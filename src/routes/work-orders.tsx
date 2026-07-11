import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, SlidersHorizontal, Plus } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PriorityBadge, StatusPill } from "@/components/priority-badge";
import { tasks, priorityRank, type TaskStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/work-orders")({
  head: () => ({
    meta: [
      { title: "Work Orders · Graywork" },
      { name: "description", content: "Track and manage every open, pending and completed work order across your facility." },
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

function WorkOrders() {
  const [filter, setFilter] = useState<TaskStatus | "all">("all");
  const [q, setQ] = useState("");

  const filtered = tasks
    .filter((t) => (filter === "all" ? true : t.status === filter))
    .filter((t) =>
      q.trim()
        ? (t.title + t.location + t.assignee + t.id).toLowerCase().includes(q.toLowerCase())
        : true,
    )
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));

  return (
    <AppShell title="Work Orders">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Work Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} of {tasks.length} orders
          </p>
        </div>
        <Link
          to="/create-order"
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-md hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" /> New
        </Link>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search orders, rooms, technicians…"
            className="pl-9"
          />
        </div>
        <button
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-card"
          aria-label="Filters"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              filter === f.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="space-y-2.5">
        {filtered.map((t) => (
          <li
            key={t.id}
            className="group rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:border-primary/20"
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
                <h3 className="mt-1 font-semibold leading-tight">{t.title}</h3>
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
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No orders match your filters.
          </li>
        )}
      </ul>
    </AppShell>
  );
}
