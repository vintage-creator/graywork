import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Search,
  SlidersHorizontal,
  Plus,
  CheckCircle2,
  X,
  LayoutGrid,
  List,
  AlertTriangle,
  CalendarClock,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PriorityBadge, StatusPill } from "@/components/priority-badge";
import { useAuth } from "@/hooks/use-auth";
import { getTasks, saveTasks, priorityRank, type TaskStatus, Task } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

interface WorkOrdersSearch {
  status?: string;
}

export const Route = createFileRoute("/work-orders")({
  validateSearch: (search: Record<string, unknown>): WorkOrdersSearch => {
    return {
      status: search.status as string | undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Work Orders · Graywork" },
      {
        name: "description",
        content:
          "Track and manage every open, pending and completed work order across your facility.",
      },
    ],
  }),
  component: WorkOrders,
});

const FILTERS: { key: TaskStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "overdue", label: "Overdue" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
];

const CATEGORIES = ["all", "Maintenance", "Housekeeping", "Inventory", "Inspection"] as const;
const PRIORITIES = ["all", "high", "medium", "low"] as const;

function WorkOrders() {
  const searchParams = Route.useSearch();
  const { user } = useAuth();
  const role = user?.role || "Facility Manager";

  const [tasksList, setTasksList] = useState<Task[]>(() => getTasks());
  const [filter, setFilter] = useState<TaskStatus | "all">("all");
  const [q, setQ] = useState("");
  const [onlyAssigned, setOnlyAssigned] = useState(role === "Worker");
  const [categoryFilter, setCategoryFilter] = useState<(typeof CATEGORIES)[number]>("all");
  const [priorityFilter, setPriorityFilter] = useState<(typeof PRIORITIES)[number]>("all");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [view, setView] = useState<"list" | "board">("list");

  // Sheet States
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [notes, setNotes] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState("");

  // Sync state on storage changes
  useEffect(() => {
    const handleSync = () => setTasksList(getTasks());
    window.addEventListener("storage", handleSync);
    return () => window.removeEventListener("storage", handleSync);
  }, []);

  // Update filter if query parameter exists
  useEffect(() => {
    if (searchParams.status) {
      const validStatus = ["active", "pending", "overdue", "completed"].includes(
        searchParams.status,
      );
      if (validStatus) {
        setFilter(searchParams.status as TaskStatus);
      }
    }
  }, [searchParams.status]);

  const handleCompleteTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    const finalPhoto =
      selectedPhoto ||
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60";

    const updated = tasksList.map((t) => {
      if (t.id === selectedTask.id) {
        return {
          ...t,
          status: "completed" as const,
          verificationNotes: notes || "Resolved by field staff.",
          verificationPhoto: finalPhoto,
        };
      }
      return t;
    });

    setTasksList(updated);
    saveTasks(updated);
    setSelectedTask(null);
    setNotes("");
    setSelectedPhoto("");
    toast.success("Job verified and completed!");
  };

  function updateTaskStatus(taskId: string, status: TaskStatus, message: string) {
    const updated = tasksList.map((task) => (task.id === taskId ? { ...task, status } : task));
    setTasksList(updated);
    saveTasks(updated);
    setSelectedTask((task) => (task && task.id === taskId ? { ...task, status } : task));
    toast.success(message);
  }

  const statusCounts = FILTERS.filter((item) => item.key !== "all").map((item) => ({
    ...item,
    count: tasksList.filter((task) => task.status === item.key).length,
  }));

  const filtered = tasksList
    .filter((t) => (filter === "all" ? true : t.status === filter))
    .filter((t) => (categoryFilter === "all" ? true : t.category === categoryFilter))
    .filter((t) => (priorityFilter === "all" ? true : t.priority === priorityFilter))
    .filter((t) => {
      if (onlyAssigned) {
        const name = user?.firstName || "";
        return (
          t.assignee.toLowerCase().includes(name.toLowerCase()) ||
          t.assignee.toLowerCase().includes("worker")
        );
      }
      return true;
    })
    .filter((t) =>
      q.trim()
        ? (t.title + t.location + t.assignee + t.id).toLowerCase().includes(q.toLowerCase())
        : true,
    )
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));

  return (
    <AppShell title="Work Orders">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Work Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} of {tasksList.length} orders · routed by priority, owner and room
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            <button
              onClick={() => setView("list")}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-md",
                view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("board")}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-md",
                view === "board" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
              aria-label="Board view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
          {role === "Facility Manager" && (
            <Link
              to="/create-order"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-md hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" /> New order
            </Link>
          )}
        </div>
      </div>

      <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statusCounts.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key as TaskStatus)}
            className={cn(
              "rounded-2xl border bg-card p-4 text-left shadow-[var(--shadow-card)] transition-colors hover:border-primary/30",
              filter === item.key ? "border-primary ring-2 ring-primary/10" : "border-border",
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{item.count}</p>
          </button>
        ))}
      </section>

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search orders, rooms, technicians…"
              className="pl-9 bg-card"
            />
          </div>
          <button
            onClick={() => setShowAdvanced((current) => !current)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-card hover:bg-secondary/40 transition-colors"
            aria-label="Filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {showAdvanced && (
          <div className="grid gap-3 rounded-2xl border border-border bg-card p-3 shadow-[var(--shadow-card)] md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Category
              </p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => setCategoryFilter(category)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium capitalize",
                      categoryFilter === category
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Priority
              </p>
              <div className="flex flex-wrap gap-2">
                {PRIORITIES.map((priority) => (
                  <button
                    key={priority}
                    onClick={() => setPriorityFilter(priority)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium capitalize",
                      priorityFilter === priority
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {priority}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Worker filter toggle */}
        {role === "Worker" && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 shadow-sm">
            <input
              type="checkbox"
              id="onlyAssigned"
              checked={onlyAssigned}
              onChange={(e) => setOnlyAssigned(e.target.checked)}
              className="accent-accent h-4 w-4 rounded border-border"
            />
            <label htmlFor="onlyAssigned" className="text-xs font-semibold cursor-pointer">
              Only show work orders assigned to my shift
            </label>
          </div>
        )}
      </div>

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              filter === f.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/20",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul
        className={cn(
          view === "board" ? "grid gap-3 lg:grid-cols-3" : "space-y-2.5",
          filtered.length === 0 && "block",
        )}
      >
        {filtered.map((t) => (
          <li key={t.id}>
            <button
              onClick={() => setSelectedTask(t)}
              className="w-full text-left group rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:border-accent hover:shadow-[var(--shadow-elevated)] block cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold text-muted-foreground">
                      {t.id}
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      · {t.category}
                    </span>
                  </div>
                  <h3 className="mt-1 font-semibold leading-tight text-sm md:text-base group-hover:text-primary transition-colors">
                    {t.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">{t.location}</p>
                </div>
                <PriorityBadge priority={t.priority} />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-[10px] font-bold text-foreground">
                    {t.assignee
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <span className="truncate">{t.assignee}</span>
                  <span>·</span>
                  <span>{t.createdAt}</span>
                </div>
                <StatusPill status={t.status} />
              </div>
              {view === "board" && (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Completion date
                  </span>
                  <span className="text-right font-semibold text-foreground">
                    {t.status === "overdue"
                      ? "Past due"
                      : t.status === "completed"
                        ? "Done"
                        : "Today"}
                  </span>
                </div>
              )}
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground bg-card">
            No orders match your filters.
          </li>
        )}
      </ul>

      {/* Task Details Sheet */}
      {selectedTask && (
        <Sheet open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
          <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
            <SheetHeader className="border-b border-border pb-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-muted-foreground">
                  {selectedTask.id}
                </span>
                <StatusPill status={selectedTask.status} />
              </div>
              <SheetTitle className="text-xl font-bold text-left mt-2">
                {selectedTask.title}
              </SheetTitle>
              <SheetDescription className="text-left mt-1 text-xs text-muted-foreground">
                Category: <strong>{selectedTask.category}</strong> · Priority:{" "}
                <strong>{selectedTask.priority}</strong>
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 py-5 text-sm">
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Location
                </Label>
                <p className="font-medium mt-0.5">{selectedTask.location}</p>
              </div>

              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Assignee
                </Label>
                <p className="font-medium mt-0.5">{selectedTask.assignee}</p>
              </div>

              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Details
                </Label>
                <p className="text-muted-foreground mt-1 leading-relaxed bg-secondary/35 p-3 rounded-lg border border-border">
                  {selectedTask.details || "No additional description provided."}
                </p>
              </div>

              {selectedTask.status === "completed" && (
                <div className="border-t border-border pt-4 space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-success-foreground font-bold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolution Evidence
                  </Label>
                  <p className="text-xs text-muted-foreground italic">
                    Notes: "{selectedTask.verificationNotes || "Work completed successfully."}"
                  </p>
                  {selectedTask.verificationPhoto && (
                    <div className="rounded-xl overflow-hidden border border-border bg-black max-h-56 mt-2 relative group">
                      <img
                        src={selectedTask.verificationPhoto}
                        alt="Completion evidence"
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[9px] px-2 py-0.5 rounded font-mono">
                        Verification Image
                      </span>
                    </div>
                  )}
                </div>
              )}

              {role === "Facility Manager" && selectedTask.status !== "completed" && (
                <div className="space-y-3 border-t border-border pt-4">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                    Manager actions
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        updateTaskStatus(selectedTask.id, "active", "Work order marked active.")
                      }
                    >
                      Set active
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        updateTaskStatus(
                          selectedTask.id,
                          "pending",
                          "Work order moved to pending review.",
                        )
                      }
                    >
                      Pending review
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        updateTaskStatus(
                          selectedTask.id,
                          "overdue",
                          "Work order escalated as overdue.",
                        )
                      }
                    >
                      <AlertTriangle className="h-4 w-4" />
                      Escalate
                    </Button>
                    <Button
                      type="button"
                      onClick={() =>
                        updateTaskStatus(selectedTask.id, "completed", "Work order closed.")
                      }
                    >
                      Close order
                    </Button>
                  </div>
                </div>
              )}

              {/* Worker Completion form if task is open and current user is Worker */}
              {selectedTask.status !== "completed" && role === "Worker" && (
                <form
                  onSubmit={handleCompleteTask}
                  className="space-y-4 border-t border-border pt-4"
                >
                  <h3 className="font-bold text-sm">Update Order Status</h3>

                  <div>
                    <Label htmlFor="completeNotes">Resolution Notes</Label>
                    <Textarea
                      id="completeNotes"
                      required
                      placeholder="e.g. Flushed drain hose, cleared dust build-up. Checked temperature is back to standard."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>

                  <div>
                    <Label>Attach Before/After Photo Evidence</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {[
                        {
                          label: "AC Unit",
                          url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500",
                        },
                        {
                          label: "Electrical Box",
                          url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500",
                        },
                        {
                          label: "Cleaning Work",
                          url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500",
                        },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setSelectedPhoto(item.url)}
                          className={cn(
                            "rounded-lg overflow-hidden border-2 h-16 relative bg-black",
                            selectedPhoto === item.url
                              ? "border-accent scale-[1.03]"
                              : "border-border opacity-70",
                          )}
                        >
                          <img
                            src={item.url}
                            alt={item.label}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 left-1 bg-black/70 text-[8px] text-white px-1 py-0.2 rounded font-semibold truncate max-w-full">
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-success text-success-foreground hover:opacity-90 mt-2 font-semibold"
                  >
                    Submit Completion Evidence
                  </Button>
                </form>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </AppShell>
  );
}
