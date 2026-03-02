import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());

    // Dynamic import for pdf-parse (Node.js only)
    const pdfParseModule = await import("pdf-parse");
    const pdfParse = (pdfParseModule as any).default || pdfParseModule;
    const data = await pdfParse(buffer);
    const text = data.text;

    // Try to extract tabular data from PDF text
    const lines = text.split("\n").filter((l: string) => l.trim());
    if (lines.length < 2) {
      return NextResponse.json({ headers: [], rows: [] });
    }

    // First non-empty line as headers (split by multiple spaces or tabs)
    const headerLine = lines[0];
    const headers = headerLine.split(/\s{2,}|\t/).map((h: string) => h.trim()).filter(Boolean);

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(/\s{2,}|\t/).map((v: string) => v.trim());
      if (values.length >= headers.length * 0.5) {
        const row: Record<string, string> = {};
        headers.forEach((h: string, j: number) => {
          row[h] = values[j] || "";
        });
        rows.push(row);
      }
    }

    return NextResponse.json({ headers, rows });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
