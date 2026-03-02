"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Wand2,
  Loader2,
} from "lucide-react";
import { ZONE_PRESET_OPTIONS } from "@/lib/zone-presets";
import {
  previewAutoAssignment,
  applyAutoAssignment,
} from "@/lib/actions/auto-assign-actions";
import type { AutoAssignConfig, AutoAssignResult } from "@/lib/auto-assign";

const GAME_TYPES = ["match", "tournament", "practice", "event"];

const steps = [
  { label: "Date Range", description: "Select date range" },
  { label: "Parameters", description: "Configure rules" },
  { label: "Preview", description: "Review assignments" },
  { label: "Confirm", description: "Apply results" },
];

export function AutoAssignWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Config state
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [priorityOrder, setPriorityOrder] = useState(GAME_TYPES);
  const [defaultZonePreset, setDefaultZonePreset] = useState("full");
  const [respectFieldTypeMatch, setRespectFieldTypeMatch] = useState(true);
  const [respectFieldSizeMatch, setRespectFieldSizeMatch] = useState(false);

  // Preview result
  const [previewResult, setPreviewResult] = useState<AutoAssignResult | null>(
    null
  );

  // Apply result
  const [applyResult, setApplyResult] = useState<{
    assignedCount: number;
    unassignedCount: number;
  } | null>(null);

  const config: AutoAssignConfig = {
    dateRange: { from: dateFrom, to: dateTo },
    priorityOrder,
    defaultZonePreset,
    respectFieldTypeMatch,
    respectFieldSizeMatch,
  };

  const movePriority = (index: number, direction: -1 | 1) => {
    const newOrder = [...priorityOrder];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= newOrder.length) return;
    [newOrder[index], newOrder[newIndex]] = [newOrder[newIndex], newOrder[index]];
    setPriorityOrder(newOrder);
  };

  const handlePreview = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await previewAutoAssignment(config);
      setPreviewResult(result);
      setStep(2);
    } catch (err: any) {
      setError(err.message || "Failed to generate preview");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await applyAutoAssignment(config);
      setApplyResult(result);
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Failed to apply assignments");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.label} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                i < step
                  ? "bg-primary text-primary-foreground"
                  : i === step
                    ? "border-2 border-primary text-primary"
                    : "border border-muted-foreground/30 text-muted-foreground"
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={`text-sm ${
                i === step ? "font-medium" : "text-muted-foreground"
              }`}
            >
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div className="mx-2 h-px w-8 bg-muted-foreground/30" />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Step 0: Date Range */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Select Date Range</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dateFrom">From</Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateTo">To</Label>
                <Input
                  id="dateTo"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => setStep(1)}
                disabled={!dateFrom || !dateTo}
              >
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Parameters */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Assignment Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Priority Order (highest first)</Label>
              <div className="space-y-2">
                {priorityOrder.map((type, i) => (
                  <div
                    key={type}
                    className="flex items-center gap-2 rounded-md border p-2"
                  >
                    <span className="w-6 text-center text-sm text-muted-foreground">
                      {i + 1}
                    </span>
                    <Badge variant="secondary" className="capitalize">
                      {type}
                    </Badge>
                    <div className="ml-auto flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => movePriority(i, -1)}
                        disabled={i === 0}
                      >
                        &uarr;
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => movePriority(i, 1)}
                        disabled={i === priorityOrder.length - 1}
                      >
                        &darr;
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Default Zone Preset</Label>
              <select
                value={defaultZonePreset}
                onChange={(e) => setDefaultZonePreset(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {ZONE_PRESET_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <Label>Field Matching Rules</Label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={respectFieldTypeMatch}
                  onChange={(e) => setRespectFieldTypeMatch(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm">
                  Require field type match (hard constraint)
                </span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={respectFieldSizeMatch}
                  onChange={(e) => setRespectFieldSizeMatch(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm">
                  Require field size match (hard constraint)
                </span>
              </label>
            </div>

            <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
              Games are assigned in priority order. Higher priority games and
              competitive divisions are placed first. Teams with the same coach
              are grouped on the same field when possible.
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(0)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button onClick={handlePreview} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    Preview
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Preview */}
      {step === 2 && previewResult && (
        <Card>
          <CardHeader>
            <CardTitle>Preview Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-md border p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {previewResult.assigned.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Will be assigned
                </div>
              </div>
              <div className="rounded-md border p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {previewResult.unassigned.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Cannot be assigned
                </div>
              </div>
              <div className="rounded-md border p-4 text-center">
                <div className="text-2xl font-bold">
                  {previewResult.assigned.length + previewResult.unassigned.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total games
                </div>
              </div>
            </div>

            {previewResult.assigned.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-medium">Proposed Assignments</h3>
                <div className="max-h-64 space-y-1 overflow-auto rounded-md border p-2">
                  {previewResult.assigned.map((a) => (
                    <div
                      key={a.gameId}
                      className="flex items-center justify-between rounded p-2 text-sm hover:bg-muted"
                    >
                      <span className="truncate font-mono text-xs">
                        {a.gameId.slice(0, 8)}...
                      </span>
                      <span>{a.fieldName}</span>
                      <Badge variant="secondary">Score: {a.score}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {previewResult.unassigned.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 font-medium text-amber-600">
                  <AlertTriangle className="h-4 w-4" />
                  Unassigned Games
                </h3>
                <div className="max-h-32 space-y-1 overflow-auto rounded-md border border-amber-200 bg-amber-50 p-2">
                  {previewResult.unassigned.map((u) => (
                    <div
                      key={u.gameId}
                      className="flex items-center justify-between p-1 text-sm"
                    >
                      <span className="font-mono text-xs">
                        {u.gameId.slice(0, 8)}...
                      </span>
                      <span className="text-xs text-amber-700">
                        {u.reason}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Adjust
              </Button>
              <Button
                onClick={handleApply}
                disabled={loading || previewResult.assigned.length === 0}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Applying...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Apply {previewResult.assigned.length} Assignment(s)
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && applyResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-600" />
              Auto-Assignment Complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {applyResult.assignedCount}
                </div>
                <div className="text-sm text-muted-foreground">
                  Games assigned
                </div>
              </div>
              <div className="rounded-md border p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {applyResult.unassignedCount}
                </div>
                <div className="text-sm text-muted-foreground">
                  Could not be assigned
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              All new assignments are created as drafts. You can review and
              confirm them on the Assignment Board.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => router.push("/assignments")}>
                Go to Assignment Board
              </Button>
              <Button variant="outline" onClick={() => router.push("/dashboard")}>
                View Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
