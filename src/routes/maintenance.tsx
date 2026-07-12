import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarClock, ClipboardPlus, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { maintenanceAssets, type MaintenanceAsset } from "@/lib/mock-data";

export const Route = createFileRoute("/maintenance")({
  head: () => ({
    meta: [
      { title: "Maintenance · Graywork" },
      { name: "description", content: "Equipment scheduling, inspections and history." },
    ],
  }),
  component: MaintenancePage,
});

function MaintenancePage() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState<MaintenanceAsset[]>(maintenanceAssets);

  function updateAsset(assetId: string, status: MaintenanceAsset["status"]) {
    setAssets((current) =>
      current.map((asset) => (asset.id === assetId ? { ...asset, status } : asset)),
    );
    toast.success("Maintenance status updated.", {
      action: {
        label: "View Dashboard",
        onClick: () => navigate({ to: "/" }),
      },
    });
  }

  return (
    <AppShell title="Maintenance">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Maintenance</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Equipment schedules, inspection dates, requests, completion dates and history.
          </p>
        </div>
        <Button asChild>
          <Link to="/create-order">
            <ClipboardPlus className="h-4 w-4" />
            Submit request
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {assets.map((asset) => (
          <article
            key={asset.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-secondary">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold">{asset.equipment}</h2>
                  <p className="text-xs text-muted-foreground">{asset.request}</p>
                </div>
              </div>
              <Badge variant={asset.status === "escalated" ? "destructive" : "secondary"}>
                {asset.status}
              </Badge>
            </div>
            <div className="mt-4 grid gap-3 text-xs md:grid-cols-2">
              <p className="flex gap-2">
                <CalendarClock className="h-3.5 w-3.5" /> {asset.schedule}
              </p>
              <p>{asset.inspection}</p>
              <p>
                Completion date: <strong>{asset.completionDate}</strong>
              </p>
              <p>History: {asset.history}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateAsset(asset.id, "scheduled")}
              >
                Schedule
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateAsset(asset.id, "escalated")}
              >
                Escalate
              </Button>
              <Button size="sm" onClick={() => updateAsset(asset.id, "completed")}>
                Complete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
