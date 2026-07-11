import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ClipboardPlus,
  UserPlus,
  AlertTriangle,
  ArrowUpRight,
  Activity,
  Clock,
  CheckCircle2,
  Timer,
  Building2,
  ChevronRight,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PriorityBadge, StatusPill } from "@/components/priority-badge";
import { currentUser, stats, tasks, priorityRank, todayLabel } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Graywork — Facility Command Center" },
      {
        name: "description",
        content:
          "Real-time facility management for staff accommodations, guest houses and camps. Track occupancy, maintenance, housekeeping and inventory from anywhere.",
      },
      { property: "og:title", content: "Graywork — Facility Command Center" },
      {
        property: "og:description",
        content: "Run staff accommodations and camps from your phone. Zero paper checklists.",
      },
    ],
  }),
  component: Dashboard,
});

const QUICK_ACTIONS = [
  {
    label: "Work request",
    sub: "Log a new task",
    icon: ClipboardPlus,
    to: "/create-order" as const,
    tone: "primary" as const,
  },
  {
    label: "Invite guest",
    sub: "Send check-in link",
    icon: UserPlus,
    to: "/create-order" as const,
    tone: "muted" as const,
  },
  {
    label: "Report issue",
    sub: "Escalate to manager",
    icon: AlertTriangle,
    to: "/alerts" as const,
    tone: "muted" as const,
  },
];

const STAT_CARDS = [
  { key: "active", label: "Active", icon: Activity, tone: "text-primary bg-primary/10" },
  { key: "overdue", label: "Overdue", icon: Timer, tone: "text-destructive bg-destructive/10" },
  { key: "pending", label: "Pending", icon: Clock, tone: "text-warning-foreground bg-warning/20" },
  {
    key: "completed",
    label: "Completed",
    icon: CheckCircle2,
    tone: "text-success-foreground bg-success/20",
  },
] as const;

function Dashboard() {
  const priorityTasks = [...tasks]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority))
    .slice(0, 5);

  return (
    <AppShell title="Overview">
      {/* Greeting */}
      <section className="mb-6">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {todayLabel()}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Hello, {currentUser.firstName}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Building2 className="h-3.5 w-3.5" />
          {currentUser.facility}
        </p>
      </section>

      {/* Quick actions */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Quick actions
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {QUICK_ACTIONS.map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.label}
                to={a.to}
                className={cn(
                  "group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left transition-all active:scale-[0.98]",
                  a.tone === "primary"
                    ? "bg-gradient-to-br from-primary to-[oklch(0.32_0.01_250)] text-primary-foreground shadow-[var(--shadow-elevated)]"
                    : "border border-border bg-card text-card-foreground hover:border-primary/20 hover:shadow-[var(--shadow-card)]",
                )}
              >
                <div
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-xl",
                    a.tone === "primary"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="mt-6">
                  <p className="text-sm font-semibold leading-tight">{a.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-[11px]",
                      a.tone === "primary"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground",
                    )}
                  >
                    {a.sub}
                  </p>
                </div>
                <ArrowUpRight
                  className={cn(
                    "absolute right-3 top-3 h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100",
                    a.tone === "primary" ? "text-primary-foreground" : "text-muted-foreground",
                  )}
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Overview stats */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Overview
          </h2>
          <span className="text-xs text-muted-foreground">Last 30 days</span>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STAT_CARDS.map((s) => {
            const Icon = s.icon;
            const value = stats[s.key as keyof typeof stats];
            return (
              <div
                key={s.key}
                className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between">
                  <div className={cn("grid h-8 w-8 place-items-center rounded-lg", s.tone)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.key === "overdue" ? "Needs attention" : "Tasks"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Priority tasks */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Priority tasks
          </h2>
          <Link
            to="/work-orders"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium hover:border-primary/30"
          >
            View all
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        <ul className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
          {priorityTasks.map((t, i) => (
            <li key={t.id}>
              <Link
                to="/work-orders"
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-secondary/50",
                  i !== priorityTasks.length - 1 && "border-b border-border",
                )}
              >
                <div
                  className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold",
                    t.priority === "high" && "bg-destructive/10 text-destructive",
                    t.priority === "medium" && "bg-warning/20 text-warning-foreground",
                    t.priority === "low" && "bg-muted text-muted-foreground",
                  )}
                >
                  {t.category.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{t.title}</p>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {t.location} · {t.assignee} · {t.createdAt}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <PriorityBadge priority={t.priority} />
                  <StatusPill status={t.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  );
}
