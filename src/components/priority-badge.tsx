import type { Priority, TaskStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    high: "bg-destructive/10 text-destructive ring-destructive/20",
    medium: "bg-warning/15 text-warning-foreground ring-warning/30",
    low: "bg-muted text-muted-foreground ring-border",
  };
  const label = { high: "High", medium: "Medium", low: "Low" }[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset",
        styles[priority],
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          priority === "high" && "bg-destructive",
          priority === "medium" && "bg-warning",
          priority === "low" && "bg-muted-foreground",
        )}
      />
      {label}
    </span>
  );
}

export function StatusPill({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, string> = {
    active: "bg-primary/10 text-primary",
    overdue: "bg-destructive/10 text-destructive",
    pending: "bg-warning/15 text-warning-foreground",
    completed: "bg-success/15 text-success-foreground",
    in_progress: "bg-warning/15 text-warning-foreground border border-warning/30 animate-pulse",
  };
  const label = status === "in_progress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", map[status])}>{label}</span>
  );
}
