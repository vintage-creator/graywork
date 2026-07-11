import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, AlertCircle, Info, BellOff } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { alerts } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts · Graywork" },
      { name: "description", content: "Real-time alerts on overdue tasks, guest arrivals and inventory thresholds." },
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
  const grouped = {
    critical: alerts.filter((a) => a.severity === "critical"),
    warning: alerts.filter((a) => a.severity === "warning"),
    info: alerts.filter((a) => a.severity === "info"),
  };

  return (
    <AppShell title="Alerts">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight lg:hidden">Alerts</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {alerts.length} notifications · {grouped.critical.length} need action
        </p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        {(Object.keys(grouped) as (keyof typeof grouped)[]).map((k) => {
          const meta = SEVERITY[k];
          const Icon = meta.icon;
          return (
            <div
              key={k}
              className={cn("rounded-2xl border p-4", meta.tone)}
            >
              <Icon className="h-5 w-5" />
              <p className="mt-2 text-2xl font-bold tabular-nums">{grouped[k].length}</p>
              <p className="text-[11px] font-medium uppercase tracking-wider opacity-80">
                {meta.label}
              </p>
            </div>
          );
        })}
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <BellOff className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">All clear</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {alerts.map((a) => {
            const meta = SEVERITY[a.severity];
            const Icon = meta.icon;
            return (
              <li
                key={a.id}
                className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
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
                    <p className="font-semibold leading-tight">{a.title}</p>
                    <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      {a.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{a.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
