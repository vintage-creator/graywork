import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardCheck, CheckSquare } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { housekeepingItems } from "@/lib/mock-data";

export const Route = createFileRoute("/housekeeping")({
  head: () => ({
    meta: [
      { title: "Housekeeping · Graywork" },
      { name: "description", content: "Housekeeping schedules, room prep and checklists." },
    ],
  }),
  component: HousekeepingPage,
});

function HousekeepingPage() {
  const navigate = useNavigate();
  const [completedChecks, setCompletedChecks] = useState<Record<string, boolean>>({});
  const [activeStatus, setActiveStatus] = useState<Record<string, string>>({});

  const completion = useMemo(() => {
    return housekeepingItems.reduce<Record<string, number>>((acc, item) => {
      const done = item.checklist.filter((check) => completedChecks[`${item.id}-${check}`]).length;
      acc[item.id] = Math.round((done / item.checklist.length) * 100);
      return acc;
    }, {});
  }, [completedChecks]);

  function toggleCheck(itemId: string, check: string) {
    setCompletedChecks((current) => ({
      ...current,
      [`${itemId}-${check}`]: !current[`${itemId}-${check}`],
    }));
  }

  function updateStatus(itemId: string, status: string) {
    setActiveStatus((current) => ({ ...current, [itemId]: status }));
    toast.success("Housekeeping status updated.", {
      action: {
        label: "View Dashboard",
        onClick: () => navigate({ to: "/" }),
      },
    });
  }

  return (
    <AppShell title="Housekeeping">
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight lg:hidden">Housekeeping</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Scheduling, room preparation and inspection checklists.
        </p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {housekeepingItems.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-secondary">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold">{item.room}</h2>
                  <p className="text-xs text-muted-foreground">
                    {item.schedule} · {item.assignee}
                  </p>
                </div>
              </div>
              <Badge>{(activeStatus[item.id] || item.status).replace("_", " ")}</Badge>
            </div>
            <div className="mt-4 space-y-2">
              {item.checklist.map((check) => (
                <label
                  key={check}
                  className={cn(
                    "flex items-center gap-2 rounded-lg bg-secondary/40 p-2 text-sm",
                    completedChecks[`${item.id}-${check}`] && "text-muted-foreground line-through",
                  )}
                >
                  <Checkbox
                    checked={!!completedChecks[`${item.id}-${check}`]}
                    onCheckedChange={() => toggleCheck(item.id, check)}
                  />
                  <CheckSquare className="h-3.5 w-3.5 text-muted-foreground" />
                  {check}
                </label>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
              <span className="text-xs font-semibold text-muted-foreground">
                Checklist {completion[item.id]}%
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateStatus(item.id, "in_progress")}
                >
                  Start
                </Button>
                <Button size="sm" onClick={() => updateStatus(item.id, "complete")}>
                  Complete
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
