"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileSpreadsheet, Check, AlertCircle, ArrowRight, ArrowLeft, Globe, Loader2, Sparkles } from "lucide-react";
import { parseFile, smartParseFile, smartParseUrl, type ParseResult, type ParsedRow } from "@/lib/parsers";
import { importFieldAllotments, importGameSchedule } from "@/lib/actions/import-actions";

interface ImportWizardProps {
  importType: "field_allotment" | "game_schedule";
}

const ALLOTMENT_FIELDS = [
  { key: "fieldName", label: "Field Name", required: true },
  { key: "date", label: "Date", required: true },
  { key: "startTime", label: "Start Time", required: true },
  { key: "endTime", label: "End Time", required: false },
  { key: "durationMin", label: "Duration (min)", required: false },
];

const GAME_FIELDS = [
  { key: "title", label: "Title", required: false },
  { key: "homeTeam", label: "Home Team", required: false },
  { key: "awayTeam", label: "Away Team", required: false },
  { key: "date", label: "Date", required: true },
  { key: "startTime", label: "Start Time", required: true },
  { key: "endTime", label: "End Time", required: false },
  { key: "durationMin", label: "Duration (min)", required: false },
  { key: "gameType", label: "Game Type", required: false },
  { key: "requiredFieldType", label: "Required Field Type", required: false },
  { key: "requiredFieldSize", label: "Required Field Size", required: false },
];

// Common column name variations for auto-detection
const COLUMN_ALIASES: Record<string, string[]> = {
  fieldName: ["field", "field name", "venue", "venue name", "facility", "location", "field_name"],
  date: ["date", "game date", "match date", "day", "game_date"],
  startTime: ["start", "start time", "time", "start_time", "begin", "kickoff"],
  endTime: ["end", "end time", "end_time", "finish"],
  durationMin: ["duration", "length", "minutes", "mins", "duration_min"],
  title: ["title", "name", "event", "event name", "description"],
  homeTeam: ["home", "home team", "home_team", "team 1", "team1", "team"],
  awayTeam: ["away", "away team", "away_team", "visitor", "team 2", "team2", "guest"],
  gameType: ["type", "game type", "match type", "game_type"],
  requiredFieldType: ["field type", "surface", "field_type"],
  requiredFieldSize: ["field size", "size", "field_size"],
};

function autoDetectMapping(headers: string[], targetFields: { key: string }[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const field of targetFields) {
    const aliases = COLUMN_ALIASES[field.key] || [field.key];
    const match = headers.find((h) =>
      aliases.some((a) => h.toLowerCase().trim() === a.toLowerCase())
    );
    if (match) mapping[field.key] = match;
  }
  return mapping;
}

export function ImportWizard({ importType }: ImportWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ recordCount: number; errorCount: number; errors: string[] } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [parseError, setParseError] = useState("");
  const [smartParsed, setSmartParsed] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  const targetFields = importType === "field_allotment" ? ALLOTMENT_FIELDS : GAME_FIELDS;

  const handleFile = useCallback(async (file: File) => {
    setParseError("");
    setParsing(true);
    try {
      // Try smart parsing first
      const result = await smartParseFile(file, importType);
      setParseResult(result);
      // Identity mapping — AI already returned the correct column names
      const identityMapping: Record<string, string> = {};
      for (const field of targetFields) {
        if (result.headers.includes(field.key)) {
          identityMapping[field.key] = field.key;
        }
      }
      setColumnMapping(identityMapping);
      setSmartParsed(true);
      setStep(3);
    } catch {
      // Fall back to basic parsing
      try {
        const result = await parseFile(file);
        setParseResult(result);
        const autoMapping = autoDetectMapping(result.headers, targetFields);
        setColumnMapping(autoMapping);
        setSmartParsed(false);
        setStep(2);
      } catch (err: any) {
        setParseError(err.message);
      }
    } finally {
      setParsing(false);
    }
  }, [targetFields, importType]);

  const handleUrl = useCallback(async () => {
    const url = urlInput.trim();
    if (!url) return;
    setParseError("");
    setParsing(true);
    try {
      const result = await smartParseUrl(url, importType);
      setParseResult(result);
      const identityMapping: Record<string, string> = {};
      for (const field of targetFields) {
        if (result.headers.includes(field.key)) {
          identityMapping[field.key] = field.key;
        }
      }
      setColumnMapping(identityMapping);
      setSmartParsed(true);
      setStep(3);
    } catch (err: any) {
      setParseError(err.message);
    } finally {
      setParsing(false);
    }
  }, [urlInput, targetFields, importType]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleImport = async () => {
    if (!parseResult) return;
    setImporting(true);

    const mappedRows = parseResult.rows.map((row) => {
      const mapped: Record<string, string> = {};
      for (const field of targetFields) {
        const sourceCol = columnMapping[field.key];
        mapped[field.key] = sourceCol ? row[sourceCol] || "" : "";
      }
      return mapped;
    });

    try {
      const result = importType === "field_allotment"
        ? await importFieldAllotments(mappedRows as any, parseResult.fileName, parseResult.fileType)
        : await importGameSchedule(mappedRows as any, parseResult.fileName, parseResult.fileType);
      setImportResult(result);
      setStep(4);
    } catch (err: any) {
      setParseError(err.message);
    } finally {
      setImporting(false);
    }
  };

  const mappedRequiredCount = targetFields.filter((f) => f.required && columnMapping[f.key]).length;
  const totalRequired = targetFields.filter((f) => f.required).length;
  const canProceedToPreview = mappedRequiredCount === totalRequired;

  return (
    <div className="space-y-6">
      {/* Steps indicator */}
      <div className="flex items-center gap-2">
        {["Upload", "Map Columns", "Preview", "Done"].map((label, i) => {
          const isSkipped = smartParsed && i === 1;
          return (
            <div key={label} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                isSkipped ? "bg-muted text-muted-foreground line-through" :
                step > i + 1 ? "bg-primary text-primary-foreground" :
                step === i + 1 ? "bg-primary text-primary-foreground" :
                "bg-muted text-muted-foreground"
              }`}>
                {isSkipped ? <Sparkles className="h-4 w-4" /> : step > i + 1 ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`text-sm ${isSkipped ? "text-muted-foreground line-through" : step === i + 1 ? "font-medium" : "text-muted-foreground"}`}>
                {isSkipped ? "AI Mapped" : label}
              </span>
              {i < 3 && <div className="mx-2 h-px w-8 bg-border" />}
            </div>
          );
        })}
      </div>

      {/* Step 1: Upload */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Upload File</CardTitle>
          </CardHeader>
          <CardContent>
            {parsing ? (
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12">
                <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
                <p className="mb-2 text-lg font-medium">Analyzing document with AI...</p>
                <p className="text-sm text-muted-foreground">This may take a few seconds</p>
              </div>
            ) : (
              <>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
                    dragOver ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="mb-2 text-lg font-medium">Drop your file here</p>
                  <p className="mb-4 text-sm text-muted-foreground">CSV, Excel (.xlsx), or PDF</p>
                  <label>
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                      }}
                    />
                    <Button asChild variant="outline">
                      <span>Browse Files</span>
                    </Button>
                  </label>
                </div>
                {importType === "game_schedule" && (
                  <>
                    <div className="my-6 flex items-center gap-4">
                      <div className="h-px flex-1 bg-border" />
                      <span className="text-sm text-muted-foreground">or import from URL</span>
                      <div className="h-px flex-1 bg-border" />
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="url"
                          placeholder="https://league-website.com/schedule"
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") handleUrl(); }}
                          className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm placeholder:text-muted-foreground"
                        />
                      </div>
                      <Button onClick={handleUrl} disabled={!urlInput.trim()}>
                        Import
                      </Button>
                    </div>
                  </>
                )}
              </>
            )}
            {parseError && (
              <div className="mt-4 flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                {parseError}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Column Mapping */}
      {step === 2 && parseResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Map Columns</span>
              <Badge variant="secondary">
                <FileSpreadsheet className="mr-1 h-3 w-3" />
                {parseResult.fileName} ({parseResult.rows.length} rows)
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Map your file columns to the required fields. Auto-detected mappings are pre-filled.
            </p>
            <div className="space-y-3">
              {targetFields.map((field) => (
                <div key={field.key} className="flex items-center gap-4">
                  <div className="w-40 text-sm font-medium">
                    {field.label}
                    {field.required && <span className="text-destructive"> *</span>}
                  </div>
                  <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={columnMapping[field.key] || ""}
                    onChange={(e) => setColumnMapping({ ...columnMapping, [field.key]: e.target.value })}
                    className="flex h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">-- Select column --</option>
                    {parseResult.headers.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  {columnMapping[field.key] && <Check className="h-4 w-4 text-green-500" />}
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!canProceedToPreview}>
                Preview
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Preview */}
      {step === 3 && parseResult && (
        <Card>
          <CardHeader>
            <CardTitle>Preview & Import</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Showing first {Math.min(parseResult.rows.length, 10)} of {parseResult.rows.length} rows.
            </p>
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-3 py-2 text-left font-medium">#</th>
                    {targetFields.filter((f) => columnMapping[f.key]).map((f) => (
                      <th key={f.key} className="px-3 py-2 text-left font-medium">{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parseResult.rows.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b">
                      <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                      {targetFields.filter((f) => columnMapping[f.key]).map((f) => (
                        <td key={f.key} className="px-3 py-2">
                          {row[columnMapping[f.key]] || <span className="text-muted-foreground">-</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(smartParsed ? 1 : 2)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={handleImport} disabled={importing}>
                {importing ? "Importing..." : `Import ${parseResult.rows.length} Rows`}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Done */}
      {step === 4 && importResult && (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold">Import Complete</h3>
            <p className="mt-2 text-muted-foreground">
              Successfully imported {importResult.recordCount} records.
              {importResult.errorCount > 0 && ` ${importResult.errorCount} rows had errors.`}
            </p>
            {importResult.errors.length > 0 && (
              <div className="mt-4 max-h-40 w-full max-w-lg overflow-y-auto rounded-md border bg-destructive/5 p-3 text-left text-sm">
                {importResult.errors.map((err, i) => (
                  <div key={i} className="text-destructive">{err}</div>
                ))}
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <Button onClick={() => router.push(importType === "field_allotment" ? "/fields" : "/games")}>
                View {importType === "field_allotment" ? "Fields" : "Games"}
              </Button>
              <Button variant="outline" onClick={() => { setStep(1); setParseResult(null); setImportResult(null); setSmartParsed(false); setUrlInput(""); }}>
                Import Another
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
