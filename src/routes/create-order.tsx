import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Camera, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/create-order")({
  head: () => ({
    meta: [
      { title: "Create Order · Graywork" },
      { name: "description", content: "Log a new maintenance, housekeeping or inventory work order in seconds." },
    ],
  }),
  component: CreateOrder,
});

const CATEGORIES = ["Maintenance", "Housekeeping", "Inventory", "Inspection"] as const;
const PRIORITIES = [
  { key: "high", label: "High", tone: "border-destructive text-destructive" },
  { key: "medium", label: "Medium", tone: "border-warning text-warning-foreground" },
  { key: "low", label: "Low", tone: "border-border text-muted-foreground" },
] as const;

function CreateOrder() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Maintenance");
  const [priority, setPriority] = useState<(typeof PRIORITIES)[number]["key"]>("medium");
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Work order submitted", {
      description: "Assigned to the on-duty technician.",
    });
    setTimeout(() => navigate({ to: "/work-orders" }), 1200);
  }

  if (submitted) {
    return (
      <AppShell title="Create Order">
        <div className="grid min-h-[60vh] place-items-center">
          <div className="text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/20 text-success-foreground">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-xl font-bold">Order submitted</h2>
            <p className="mt-1 text-sm text-muted-foreground">Redirecting to Work Orders…</p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Create Order">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight lg:hidden">New Work Order</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          File a request. The right team gets notified instantly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Category
          </Label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                  category === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:border-primary/30",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" required placeholder="e.g. AC leaking in bedroom" className="mt-1.5" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="block">Block / Room</Label>
              <Input id="block" required placeholder="Block B · Room 204" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="reporter">Reported by</Label>
              <Input id="reporter" placeholder="Guest / staff name" className="mt-1.5" />
            </div>
          </div>
          <div>
            <Label htmlFor="detail">Details</Label>
            <Textarea
              id="detail"
              rows={4}
              placeholder="Describe the issue clearly. When did it start? Any hazards?"
              className="mt-1.5 resize-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Priority
          </Label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPriority(p.key)}
                className={cn(
                  "rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-all",
                  priority === p.key ? p.tone + " bg-background" : "border-border bg-background text-muted-foreground",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-border bg-card/50 p-6 text-center">
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-secondary">
            <Camera className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="mt-2 text-sm font-medium">Add photo evidence</p>
          <p className="text-xs text-muted-foreground">Optional — up to 4 photos</p>
        </div>

        <div className="flex gap-2">
          <Button type="button" variant="outline" className="flex-1">
            Save draft
          </Button>
          <Button type="submit" className="flex-1">
            Submit order
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
