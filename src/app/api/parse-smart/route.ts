import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";
import * as XLSX from "xlsx";

const MAX_INPUT_CHARS = 30000;

const FIELD_ALLOTMENT_PROMPT = `You are a data extraction assistant. Extract field/venue time allotment data from the following document text.

Return a JSON array where each element has these exact keys:
- fieldName: the field or venue name (string)
- date: the date in YYYY-MM-DD format (string)
- startTime: the start time in HH:mm 24-hour format (string)
- endTime: the end time in HH:mm 24-hour format (string, or empty string if not available)
- durationMin: duration in minutes (string number, or empty string if not available)

Rules:
- Normalize all dates to YYYY-MM-DD format
- Normalize all times to HH:mm 24-hour format
- If a section header specifies a field name, apply it to all rows in that section
- If a section header specifies a date, apply it to all rows in that section
- Skip any rows that don't represent actual time allotments
- Return ONLY the JSON array, no other text`;

const GAME_SCHEDULE_PROMPT = `You are a data extraction assistant. Extract game/match schedule data from the following document text.

Return a JSON array where each element has these exact keys:
- title: game/event title (string, or empty string)
- homeTeam: home team name (string, or empty string)
- awayTeam: away team name (string, or empty string)
- date: the date in YYYY-MM-DD format (string)
- startTime: the start time in HH:mm 24-hour format (string)
- endTime: the end time in HH:mm 24-hour format (string, or empty string if not available)
- durationMin: duration in minutes (string number, or empty string if not available)
- gameType: type of game e.g. "match", "tournament", "friendly" (string, or empty string)
- requiredFieldType: field type like "grass", "turf" (string, or empty string if not specified)
- requiredFieldSize: field size like "full", "half", "11v11", "7v7" (string, or empty string if not specified)

Rules:
- Normalize all dates to YYYY-MM-DD format
- Normalize all times to HH:mm 24-hour format
- If "vs" or "v" appears between two team names, the first is home and second is away
- If a title contains team names in "Team A vs Team B" format, extract them into homeTeam and awayTeam as well
- Skip any rows that don't represent actual games
- Return ONLY the JSON array, no other text`;

async function extractTextFromFile(formData: FormData): Promise<{ text: string; fileName: string; fileType: string }> {
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  const fileName = file.name;
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  if (ext === "pdf") {
    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfParseModule = await import("pdf-parse");
    const pdfParse = (pdfParseModule as any).default || pdfParseModule;
    const data = await pdfParse(buffer);
    return { text: data.text, fileName, fileType: "pdf" };
  }

  if (ext === "xlsx" || ext === "xls") {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheets = workbook.SheetNames.map((name) => {
      const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[name]);
      return `--- Sheet: ${name} ---\n${csv}`;
    });
    return { text: sheets.join("\n\n"), fileName, fileType: "xlsx" };
  }

  if (ext === "csv") {
    const text = await file.text();
    return { text, fileName, fileType: "csv" };
  }

  throw new Error(`Unsupported file type: .${ext}`);
}

async function extractTextFromUrl(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "FieldManager/1.0" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Failed to fetch URL: ${res.status} ${res.statusText}`);

  const html = await res.text();
  // Strip HTML tags, scripts, and styles to get plain text
  const text = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#\d+;/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return text;
}

function parseJsonResponse(text: string): Record<string, string>[] {
  // Handle markdown code fences
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }

  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) throw new Error("Expected JSON array");

  // Normalize all values to strings
  return parsed.map((row: Record<string, any>) => {
    const normalized: Record<string, string> = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[key] = value == null ? "" : String(value);
    }
    return normalized;
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Smart parsing not configured" }, { status: 501 });
  }

  try {
    let text: string;
    let fileName: string;
    let fileType: string;
    let importType: string;

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      importType = formData.get("importType") as string || "field_allotment";
      const extracted = await extractTextFromFile(formData);
      text = extracted.text;
      fileName = extracted.fileName;
      fileType = extracted.fileType;
    } else {
      const body = await req.json();
      importType = body.importType || "field_allotment";
      if (!body.url) {
        return NextResponse.json({ error: "No file or URL provided" }, { status: 400 });
      }
      text = await extractTextFromUrl(body.url);
      fileName = body.url;
      fileType = "url";
    }

    // Truncate to keep costs low
    if (text.length > MAX_INPUT_CHARS) {
      text = text.substring(0, MAX_INPUT_CHARS);
    }

    if (!text.trim()) {
      return NextResponse.json({ error: "No text content found in document" }, { status: 400 });
    }

    const systemPrompt = importType === "game_schedule" ? GAME_SCHEDULE_PROMPT : FIELD_ALLOTMENT_PROMPT;

    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        { role: "user", content: `Here is the document text to extract data from:\n\n${text}` },
      ],
    });

    const responseText = message.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("");

    const rows = parseJsonResponse(responseText);

    if (rows.length === 0) {
      return NextResponse.json({ error: "No data could be extracted from the document" }, { status: 422 });
    }

    const headers = Object.keys(rows[0]);

    return NextResponse.json({
      headers,
      rows,
      fileName,
      fileType,
      smartParsed: true,
    });
  } catch (error: any) {
    console.error("Smart parse error:", error);
    return NextResponse.json(
      { error: error.message || "Smart parsing failed" },
      { status: 500 }
    );
  }
}
