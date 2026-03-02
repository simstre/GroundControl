"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Pencil,
  Trash2,
  Play,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
} from "lucide-react";
import {
  createLeagueSource,
  updateLeagueSource,
  deleteLeagueSource,
  triggerScrape,
} from "@/lib/actions/league-source-actions";
import { toast } from "sonner";

interface ScrapeLog {
  id: string;
  status: string;
  gamesFound: number;
  gamesCreated: number;
  gamesUpdated: number;
  error: string;
  durationMs: number;
  createdAt: string;
}

interface LeagueSourceData {
  id: string;
  name: string;
  shortCode: string;
  url: string;
  scrapeSelector: string;
  scrapeConfig: string;
  active: boolean;
  cadenceMinutes: number;
  lastScrapedAt: string | null;
  lastGameCount: number;
  lastError: string;
  scrapeLogs: ScrapeLog[];
}

interface LeagueSourcesManagementProps {
  sources: LeagueSourceData[];
}

function formatRelativeTime(isoString: string | null): string {
  if (!isoString) return "Never";
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString();
}

function SourceForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial?: Partial<LeagueSourceData>;
  onSubmit: (data: {
    name: string;
    shortCode: string;
    url: string;
    scrapeSelector: string;
    scrapeConfig: string;
    active: boolean;
    cadenceMinutes: number;
  }) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [shortCode, setShortCode] = useState(initial?.shortCode || "");
  const [url, setUrl] = useState(initial?.url || "");
  const [scrapeSelector, setScrapeSelector] = useState(
    initial?.scrapeSelector || ""
  );
  const [scrapeConfig, setScrapeConfig] = useState(
    initial?.scrapeConfig || "{}"
  );
  const [active, setActive] = useState(initial?.active ?? true);
  const [cadenceMinutes, setCadenceMinutes] = useState(
    initial?.cadenceMinutes ?? 5
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        name,
        shortCode,
        url,
        scrapeSelector,
        scrapeConfig,
        active,
        cadenceMinutes,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. NCFC Spring League"
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Short Code (optional)</Label>
        <Input
          value={shortCode}
          onChange={(e) => setShortCode(e.target.value)}
          placeholder="e.g. NCFC"
        />
      </div>
      <div className="space-y-2">
        <Label>URL</Label>
        <Input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://league-website.com/schedule"
          required
        />
      </div>
      <div className="space-y-2">
        <Label>CSS Selector Hint (optional)</Label>
        <Input
          value={scrapeSelector}
          onChange={(e) => setScrapeSelector(e.target.value)}
          placeholder="e.g. .schedule-table, #games-list"
        />
        <p className="text-xs text-muted-foreground">
          Hints for the AI about where schedule data is on the page
        </p>
      </div>
      <div className="space-y-2">
        <Label>Config JSON (optional)</Label>
        <Input
          value={scrapeConfig}
          onChange={(e) => setScrapeConfig(e.target.value)}
          placeholder='{"gender": "boys", "ageBracket": "U12"}'
        />
        <p className="text-xs text-muted-foreground">
          Extra metadata: gender, ageBracket, division
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="space-y-2">
          <Label>Cadence (minutes)</Label>
          <Input
            type="number"
            min={1}
            value={cadenceMinutes}
            onChange={(e) => setCadenceMinutes(parseInt(e.target.value) || 5)}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="source-active"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          <Label htmlFor="source-active" className="font-normal">
            Active
          </Label>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function ScrapeLogsTable({ logs }: { logs: ScrapeLog[] }) {
  if (logs.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">No scrape logs yet.</p>
    );
  }

  return (
    <div className="rounded-md border">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-3 py-2 text-left font-medium">Time</th>
            <th className="px-3 py-2 text-left font-medium">Status</th>
            <th className="px-3 py-2 text-right font-medium">Found</th>
            <th className="px-3 py-2 text-right font-medium">Created</th>
            <th className="px-3 py-2 text-right font-medium">Updated</th>
            <th className="px-3 py-2 text-right font-medium">Duration</th>
            <th className="px-3 py-2 text-left font-medium">Error</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b">
              <td className="px-3 py-2 text-muted-foreground">
                {formatDateTime(log.createdAt)}
              </td>
              <td className="px-3 py-2">
                <Badge
                  variant={
                    log.status === "success"
                      ? "secondary"
                      : log.status === "error"
                        ? "destructive"
                        : "outline"
                  }
                >
                  {log.status}
                </Badge>
              </td>
              <td className="px-3 py-2 text-right">{log.gamesFound}</td>
              <td className="px-3 py-2 text-right">{log.gamesCreated}</td>
              <td className="px-3 py-2 text-right">{log.gamesUpdated}</td>
              <td className="px-3 py-2 text-right">
                {log.durationMs > 0 ? `${(log.durationMs / 1000).toFixed(1)}s` : "-"}
              </td>
              <td className="max-w-[200px] truncate px-3 py-2 text-muted-foreground">
                {log.error || "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LeagueSourcesManagement({
  sources,
}: LeagueSourcesManagementProps) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [scrapingIds, setScrapingIds] = useState<Set<string>>(new Set());

  const handleCreate = async (data: {
    name: string;
    shortCode: string;
    url: string;
    scrapeSelector: string;
    scrapeConfig: string;
    active: boolean;
    cadenceMinutes: number;
  }) => {
    try {
      await createLeagueSource(data);
      toast.success("League source created");
      setAddOpen(false);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create source";
      toast.error(msg);
    }
  };

  const handleUpdate = async (
    id: string,
    data: {
      name: string;
      shortCode: string;
      url: string;
      scrapeSelector: string;
      scrapeConfig: string;
      active: boolean;
      cadenceMinutes: number;
    }
  ) => {
    try {
      await updateLeagueSource(id, data);
      toast.success("League source updated");
      setEditingId(null);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update source";
      toast.error(msg);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete league source "${name}"? This cannot be undone.`))
      return;
    try {
      await deleteLeagueSource(id);
      toast.success("League source deleted");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete source";
      toast.error(msg);
    }
  };

  const handleScrape = async (id: string) => {
    setScrapingIds((prev) => new Set(prev).add(id));
    try {
      const result = await triggerScrape(id);
      if (result.error) {
        toast.error(`Scrape error: ${result.error}`);
      } else {
        toast.success(
          `Scrape complete: ${result.gamesFound} found, ${result.gamesCreated} created, ${result.gamesUpdated} updated`
        );
      }
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Scrape failed";
      toast.error(msg);
    } finally {
      setScrapingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>League Sources</CardTitle>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Source
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add League Source</DialogTitle>
              </DialogHeader>
              <SourceForm
                onSubmit={handleCreate}
                onCancel={() => setAddOpen(false)}
                submitLabel="Create Source"
              />
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {sources.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No league sources configured. Add one to start scraping game
              schedules automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {sources.map((source) => (
                <div
                  key={source.id}
                  className="rounded-lg border bg-card p-4"
                >
                  {editingId === source.id ? (
                    <div>
                      <h3 className="mb-3 text-sm font-medium">
                        Edit League Source
                      </h3>
                      <SourceForm
                        initial={source}
                        onSubmit={(data) => handleUpdate(source.id, data)}
                        onCancel={() => setEditingId(null)}
                        submitLabel="Save Changes"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{source.name}</h3>
                            {source.shortCode && (
                              <Badge variant="outline" className="text-xs">
                                {source.shortCode}
                              </Badge>
                            )}
                            <Badge
                              variant={
                                source.active ? "secondary" : "destructive"
                              }
                            >
                              {source.active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span className="truncate">{source.url}</span>
                          </a>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span>
                              Last scraped:{" "}
                              {formatRelativeTime(source.lastScrapedAt)}
                            </span>
                            <span>Games: {source.lastGameCount}</span>
                            <span>Cadence: {source.cadenceMinutes}m</span>
                          </div>
                          {source.lastError && (
                            <p className="mt-1 text-xs text-destructive">
                              Error: {source.lastError}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleScrape(source.id)}
                            disabled={scrapingIds.has(source.id)}
                            title="Scrape Now"
                          >
                            {scrapingIds.has(source.id) ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(source.id)}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleDelete(source.id, source.name)
                            }
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Expandable scrape logs */}
                      <div className="mt-3 border-t pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(
                              expandedId === source.id ? null : source.id
                            )
                          }
                          className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                          {expandedId === source.id ? (
                            <ChevronDown className="h-3 w-3" />
                          ) : (
                            <ChevronRight className="h-3 w-3" />
                          )}
                          Recent Scrape Logs ({source.scrapeLogs.length})
                        </button>
                        {expandedId === source.id && (
                          <div className="mt-2">
                            <ScrapeLogsTable logs={source.scrapeLogs} />
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
