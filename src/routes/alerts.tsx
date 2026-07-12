import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  AlertTriangle,
  AlertCircle,
  Info,
  BellOff,
  Plus,
  FileText,
  ChevronRight,
  CheckSquare,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { getAlerts, getIssues, saveIssues, Alert, ReportedIssue } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts & Issues · Graywork" },
      {
        name: "description",
        content: "Real-time alerts and user reported issues for your facility.",
      },
    ],
  }),
  component: Alerts,
});

const SEVERITY = {
  critical: {
    icon: AlertTriangle,
    tone: "bg-destructive/10 text-destructive border-destructive/30",
    label: "Critical",
  },
  warning: {
    icon: AlertCircle,
    tone: "bg-warning/15 text-warning-foreground border-warning/40",
    label: "Warning",
  },
  info: {
    icon: Info,
    tone: "bg-primary/10 text-primary border-primary/20",
    label: "Info",
  },
} as const;

function Alerts() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"alerts" | "issues">("alerts");
  const [alertsList, setAlertsList] = useState<Alert[]>(() => getAlerts());
  const [issuesList, setIssuesList] = useState<ReportedIssue[]>(() => getIssues());

  // Reported Issue Details Modal
  const [selectedIssue, setSelectedIssue] = useState<ReportedIssue | null>(null);

  // Form states
  const [reportOpen, setReportOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState<"critical" | "warning" | "info">("warning");

  const getAlertTarget = (id: string) => {
    switch (id) {
      case "AL-01":
        return "/work-orders";
      case "AL-02":
        return "/rooms";
      case "AL-03":
        return "/inventory";
      case "AL-04":
        return "/rooms";
      default:
        return null;
    }
  };

  // Sync state on storage events
  useEffect(() => {
    const handleSync = () => {
      setAlertsList(getAlerts());
      setIssuesList(getIssues());
    };
    window.addEventListener("storage", handleSync);
    return () => window.removeEventListener("storage", handleSync);
  }, []);

  const handleReportIssue = (e: React.FormEvent) => {
    e.preventDefault();

    const newIssue: ReportedIssue = {
      id: `ISS-${Math.floor(103 + Math.random() * 100)}`,
      title,
      description,
      location,
      reporter: "Amaka O. (Manager)",
      severity,
      status: "open",
      createdAt: "Just now",
    };

    const updated = [newIssue, ...issuesList];
    setIssuesList(updated);
    saveIssues(updated);

    // Reset Form
    setTitle("");
    setDescription("");
    setLocation("");
    setSeverity("warning");
    setReportOpen(false);

    toast.success("Issue Reported Successfully", {
      description: "Technicians will inspect this blocker immediately.",
      action: {
        label: "View issues",
        onClick: () => setActiveTab("issues"),
      },
    });
  };

  const handleResolveIssue = (issueId: string) => {
    const updated = issuesList.map((issue) => {
      if (issue.id === issueId) {
        return { ...issue, status: "resolved" as const };
      }
      return issue;
    });
    setIssuesList(updated);
    saveIssues(updated);
    setSelectedIssue(null);
    toast.success("Issue marked as resolved.", {
      action: {
        label: "View Overview",
        onClick: () => navigate({ to: "/" }),
      },
    });
  };

  const criticalAlertsCount = alertsList.filter((a) => a.severity === "critical").length;
  const openIssuesCount = issuesList.filter((i) => i.status !== "resolved").length;

  return (
    <AppShell title="Alerts & Issues">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Alerts & Issues</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {alertsList.length} notifications · {openIssuesCount} active blockers
          </p>
        </div>

        {/* Report an Issue button */}
        <Dialog open={reportOpen} onOpenChange={setReportOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-accent text-accent-foreground px-4 py-2.5 text-xs font-semibold shadow-md hover:opacity-90 cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Report Issue
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md bg-card border border-border rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Report Facility Issue</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Escalate operational failures, noise, safety hazards or outages.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleReportIssue} className="space-y-4 py-3">
              <div>
                <Label htmlFor="issueTitle">Issue Title</Label>
                <Input
                  id="issueTitle"
                  required
                  placeholder="e.g. Utility water pump failure"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="issueLocation">Location</Label>
                  <Input
                    id="issueLocation"
                    required
                    placeholder="e.g. Utility Room / Block C"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Severity</Label>
                  <div className="mt-1.5">
                    <Select value={severity} onValueChange={(val: any) => setSeverity(val)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical Blocker</SelectItem>
                        <SelectItem value="warning">Warning / Alert</SelectItem>
                        <SelectItem value="info">General Info</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="issueDesc">Description</Label>
                <Textarea
                  id="issueDesc"
                  required
                  rows={4}
                  placeholder="Provide precise details of the issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1.5 resize-none"
                />
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full bg-primary hover:opacity-90 font-semibold">
                  Submit Issue Report
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 border-b border-border pb-px">
        <button
          onClick={() => setActiveTab("alerts")}
          className={cn(
            "pb-3 text-sm font-semibold border-b-2 px-1 transition-colors cursor-pointer",
            activeTab === "alerts"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          System Alerts ({criticalAlertsCount})
        </button>
        <button
          onClick={() => setActiveTab("issues")}
          className={cn(
            "pb-3 text-sm font-semibold border-b-2 px-1 transition-colors cursor-pointer",
            activeTab === "issues"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          Reported Issues ({openIssuesCount})
        </button>
      </div>

      {/* Tab Content: Alerts */}
      {activeTab === "alerts" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {["critical", "warning", "info"].map((k) => {
              const meta = SEVERITY[k as keyof typeof SEVERITY];
              const Icon = meta.icon;
              const count = alertsList.filter((a) => a.severity === k).length;
              return (
                <div key={k} className={cn("rounded-2xl border p-4", meta.tone)}>
                  <Icon className="h-5 w-5" />
                  <p className="mt-2 text-2xl font-bold tabular-nums">{count}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                    {meta.label}
                  </p>
                </div>
              );
            })}
          </div>

          {alertsList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center bg-card">
              <BellOff className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">All clear</p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {alertsList.map((a) => {
                const meta = SEVERITY[a.severity as keyof typeof SEVERITY];
                const Icon = meta.icon;
                const target = getAlertTarget(a.id);
                return (
                  <li key={a.id}>
                    <button
                      onClick={() => target && navigate({ to: target })}
                      className={cn(
                        "w-full text-left flex gap-3 rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] transition-all",
                        target
                          ? "hover:border-accent hover:shadow-[var(--shadow-elevated)] cursor-pointer"
                          : "border-border pointer-events-none",
                      )}
                    >
                      <div
                        className={cn(
                          "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
                          meta.tone,
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-tight text-sm text-foreground">{a.title}</p>
                          <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            {a.time}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{a.detail}</p>
                      </div>
                      {target && <ChevronRight className="h-4 w-4 text-muted-foreground self-center" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Tab Content: Issues */}
      {activeTab === "issues" && (
        <div className="space-y-3">
          {issuesList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center bg-card">
              <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">No reported issues found</p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {issuesList.map((issue) => {
                const isCritical = issue.severity === "critical";
                const isResolved = issue.status === "resolved";
                return (
                  <li key={issue.id}>
                    <button
                      onClick={() => setSelectedIssue(issue)}
                      className={cn(
                        "w-full text-left rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:border-accent hover:shadow-[var(--shadow-elevated)] flex items-start gap-4 cursor-pointer",
                        isResolved
                          ? "opacity-60 border-border"
                          : isCritical
                            ? "border-destructive/30"
                            : "border-border",
                      )}
                    >
                      <div
                        className={cn(
                          "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
                          isResolved
                            ? "bg-secondary text-muted-foreground border-border"
                            : isCritical
                              ? "bg-destructive/10 text-destructive border-destructive/30"
                              : "bg-warning/10 text-warning-foreground border-warning/30",
                        )}
                      >
                        {isResolved ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <AlertTriangle className="h-4 w-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[9px] font-bold text-muted-foreground">
                              {issue.id}
                            </span>
                            <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">
                              {" "}
                              · {issue.location}
                            </span>
                          </div>
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase",
                              isResolved
                                ? "bg-secondary text-muted-foreground"
                                : isCritical
                                  ? "bg-destructive/15 text-destructive"
                                  : "bg-warning/15 text-warning-foreground",
                            )}
                          >
                            {issue.status}
                          </span>
                        </div>
                        <h3 className="font-semibold mt-1 leading-tight text-sm text-foreground">
                          {issue.title}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {issue.description}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground self-center" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Reported Issue details Sheet */}
      {selectedIssue && (
        <Sheet open={!!selectedIssue} onOpenChange={(open) => !open && setSelectedIssue(null)}>
          <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
            <SheetHeader className="border-b border-border pb-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-muted-foreground">
                  {selectedIssue.id}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase",
                    selectedIssue.status === "resolved"
                      ? "bg-secondary text-muted-foreground"
                      : selectedIssue.severity === "critical"
                        ? "bg-destructive/15 text-destructive"
                        : "bg-warning/15 text-warning-foreground",
                  )}
                >
                  {selectedIssue.status}
                </span>
              </div>
              <SheetTitle className="text-xl font-bold text-left mt-2">
                {selectedIssue.title}
              </SheetTitle>
              <SheetDescription className="text-left mt-1 text-xs text-muted-foreground">
                Reported by <strong>{selectedIssue.reporter}</strong> · {selectedIssue.createdAt}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 py-5 text-sm">
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Location
                </Label>
                <p className="font-medium mt-0.5">{selectedIssue.location}</p>
              </div>

              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Severity Level
                </Label>
                <p className="font-medium mt-0.5 capitalize">{selectedIssue.severity}</p>
              </div>

              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Issue Description
                </Label>
                <p className="text-muted-foreground mt-1 leading-relaxed bg-secondary/35 p-3 rounded-lg border border-border">
                  {selectedIssue.description}
                </p>
              </div>

              {selectedIssue.status !== "resolved" && (
                <div className="border-t border-border pt-4 flex gap-2">
                  <Button
                    onClick={() => handleResolveIssue(selectedIssue.id)}
                    className="w-full bg-success text-success-foreground hover:opacity-90 font-semibold"
                  >
                    Resolve Issue (Clear Blockage)
                  </Button>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </AppShell>
  );
}
