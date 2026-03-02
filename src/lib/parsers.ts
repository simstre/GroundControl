import * as XLSX from "xlsx";

export interface ParsedRow {
  [key: string]: string;
}

export interface ParseResult {
  headers: string[];
  rows: ParsedRow[];
  fileName: string;
  fileType: string;
}

export interface SmartParseResult extends ParseResult {
  smartParsed: boolean;
}

export async function parseFile(file: File): Promise<ParseResult> {
  const fileName = file.name;
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  if (ext === "csv") {
    return parseCSV(file, fileName);
  } else if (ext === "xlsx" || ext === "xls") {
    return parseExcel(file, fileName);
  } else if (ext === "pdf") {
    return parsePDF(file, fileName);
  }

  throw new Error(`Unsupported file type: .${ext}`);
}

async function parseCSV(file: File, fileName: string): Promise<ParseResult> {
  const text = await file.text();
  const workbook = XLSX.read(text, { type: "string" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });

  const headers = data.length > 0 ? Object.keys(data[0]) : [];
  const rows = data.map((row) => {
    const parsed: ParsedRow = {};
    for (const key of headers) {
      parsed[key] = String(row[key] ?? "");
    }
    return parsed;
  });

  return { headers, rows, fileName, fileType: "csv" };
}

async function parseExcel(file: File, fileName: string): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });

  const headers = data.length > 0 ? Object.keys(data[0]) : [];
  const rows = data.map((row) => {
    const parsed: ParsedRow = {};
    for (const key of headers) {
      parsed[key] = String(row[key] ?? "");
    }
    return parsed;
  });

  return { headers, rows, fileName, fileType: "xlsx" };
}

async function parsePDF(file: File, fileName: string): Promise<ParseResult> {
  // PDF parsing happens server-side via API route
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/parse-pdf", { method: "POST", body: formData });
  if (!res.ok) throw new Error("Failed to parse PDF");

  const result = await res.json();
  return { ...result, fileName, fileType: "pdf" };
}

export async function smartParseFile(file: File, importType: string): Promise<SmartParseResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("importType", importType);

  const res = await fetch("/api/parse-smart", { method: "POST", body: formData });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Smart parsing failed" }));
    throw new Error(err.error || "Smart parsing failed");
  }

  return res.json();
}

export async function smartParseUrl(url: string, importType: string): Promise<SmartParseResult> {
  const res = await fetch("/api/parse-smart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, importType }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Smart parsing failed" }));
    throw new Error(err.error || "Smart parsing failed");
  }

  return res.json();
}
