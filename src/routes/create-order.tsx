import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Camera,
  CheckCircle2,
  Wrench,
  ClipboardCheck,
  Box,
  CheckSquare,
  Trash2,
  ArrowLeft,
  Save,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getTasks, saveTasks, Task, Priority } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/create-order")({
  head: () => ({
    meta: [
      { title: "Create Order · Graywork" },
      {
        name: "description",
        content: "Log a new maintenance, housekeeping or inventory work order in seconds.",
      },
    ],
  }),
  component: CreateOrder,
});

const CATEGORIES = [
  {
    key: "Maintenance",
    label: "Maintenance",
    desc: "AC repair, plumbing, structures",
    icon: Wrench,
    color: "from-blue-500/10 to-indigo-500/10 text-indigo-500 border-indigo-500/30",
  },
  {
    key: "Housekeeping",
    label: "Housekeeping",
    desc: "Cleaning, sheets, room prep",
    icon: ClipboardCheck,
    color: "from-purple-500/10 to-pink-500/10 text-pink-500 border-pink-500/30",
  },
  {
    key: "Inventory",
    label: "Inventory",
    desc: "Towels, soaps, cutlery restocking",
    icon: Box,
    color: "from-amber-500/10 to-orange-500/10 text-orange-500 border-orange-500/30",
  },
  {
    key: "Inspection",
    label: "Inspection",
    desc: "Fire safety, electrical audits",
    icon: CheckSquare,
    color: "from-emerald-500/10 to-teal-500/10 text-emerald-500 border-emerald-500/30",
  },
] as const;

const PRIORITIES = [
  {
    key: "high",
    label: "High Priority",
    desc: "Immediate resolution",
    color:
      "border-destructive text-destructive bg-destructive/5 hover:bg-destructive/10 ring-destructive/20",
  },
  {
    key: "medium",
    label: "Medium",
    desc: "Within 24 hours",
    color:
      "border-warning text-warning-foreground bg-warning/10 hover:bg-warning/15 ring-warning/20",
  },
  {
    key: "low",
    label: "Low Priority",
    desc: "General schedule",
    color: "border-border text-muted-foreground bg-secondary/50 hover:bg-secondary ring-muted/20",
  },
] as const;

const ASSIGNEES = {
  Maintenance: "Ibrahim K.",
  Housekeeping: "Blessing E.",
  Inventory: "Grace N.",
  Inspection: "Tunde F.",
};

function CreateOrder() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]["key"]>("Maintenance");
  const [priority, setPriority] = useState<Priority>("medium");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [reporter, setReporter] = useState("");
  const [details, setDetails] = useState("");
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [attachedPhotos, setAttachedPhotos] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  // Mock draft save notification
  useEffect(() => {
    if (title || location) {
      setIsSavingDraft(true);
      const timer = setTimeout(() => setIsSavingDraft(false), 800);
      return () => clearTimeout(timer);
    }
  }, [title, location, details, category, priority]);

  function handleAttachPhoto() {
    const samplePhotos = [
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500",
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500",
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500",
    ];
    if (attachedPhotos.length >= 3) {
      toast.error("Maximum 3 photos allowed.");
      return;
    }
    const nextPhoto = samplePhotos[attachedPhotos.length];
    setAttachedPhotos([...attachedPhotos, nextPhoto]);
    toast.success("Photo attached successfully!");
  }

  function handleRemovePhoto(index: number) {
    setAttachedPhotos(attachedPhotos.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);

    const newId = `WO-${Math.floor(2042 + Math.random() * 100)}`;
    const assignee = ASSIGNEES[category] || "Unassigned";

    const newOrder: Task = {
      id: newId,
      title,
      location,
      priority,
      status: "active",
      assignee,
      createdAt: "Just now",
      category,
      details,
      verificationPhoto: attachedPhotos[0] || undefined,
    };

    const currentTasks = getTasks();
    const updatedTasks = [newOrder, ...currentTasks];
    saveTasks(updatedTasks);

    toast.success("Work Order Logs Created", {
      description: `Assigned to ${assignee} (${category} team).`,
      action: {
        label: "View logs",
        onClick: () => navigate({ to: "/work-orders" }),
      },
    });

    setTimeout(() => {
      navigate({ to: "/work-orders" });
    }, 1200);
  }

  if (submitted) {
    return (
      <AppShell title="Create Order">
        <div className="grid min-h-[60vh] place-items-center">
          <div className="text-center space-y-4">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/20 text-success-foreground animate-bounce">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Order submitted successfully!</h2>
            <p className="text-sm text-muted-foreground">Redirecting you to Work Orders logs…</p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Create Order">
      {/* Top Header info */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">New Work Order</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            File an operational task. The system handles routing and scheduling.
          </p>
        </div>

        {/* Dynamic Saving Notification */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Save className="h-3.5 w-3.5" />
          <span>{isSavingDraft ? "Autosaving changes..." : "Draft saved to device"}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Picker */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Category
          </Label>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.key;
              return (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => setCategory(cat.key)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all hover:bg-secondary/40 active:scale-[0.98] cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/25"
                      : "border-border bg-background",
                  )}
                >
                  <div
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br border",
                      cat.color,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight">{cat.label}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                      {cat.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Form Fields */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-4">
          <div>
            <Label
              htmlFor="title"
              className="font-semibold text-xs text-muted-foreground uppercase tracking-wider"
            >
              Title
            </Label>
            <Input
              id="title"
              required
              placeholder="e.g. Refrigerator not cooling in room 108"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 bg-background"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor="block"
                className="font-semibold text-xs text-muted-foreground uppercase tracking-wider"
              >
                Block / Room Location
              </Label>
              <Input
                id="block"
                required
                placeholder="e.g. Block B · Room 204"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 bg-background"
              />
            </div>
            <div>
              <Label
                htmlFor="reporter"
                className="font-semibold text-xs text-muted-foreground uppercase tracking-wider"
              >
                Reported By (Tenant/Staff)
              </Label>
              <Input
                id="reporter"
                placeholder="e.g. Blessing E. / Guest"
                value={reporter}
                onChange={(e) => setReporter(e.target.value)}
                className="mt-1.5 bg-background"
              />
            </div>
          </div>

          <div>
            <Label
              htmlFor="detail"
              className="font-semibold text-xs text-muted-foreground uppercase tracking-wider"
            >
              Additional details
            </Label>
            <Textarea
              id="detail"
              rows={4}
              placeholder="Provide a clear description of the issue. E.g. compressor is silent, leakage around the base..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="mt-1.5 resize-none bg-background"
            />
          </div>
        </div>

        {/* Priority Selector */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Task Priority
          </Label>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PRIORITIES.map((p) => {
              const isSelected = priority === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPriority(p.key)}
                  className={cn(
                    "flex flex-col rounded-xl border p-4 text-left transition-all active:scale-[0.98] cursor-pointer",
                    isSelected
                      ? p.color + " border-2 ring-2"
                      : "border-border bg-background hover:bg-secondary/40",
                  )}
                >
                  <span className="text-sm font-semibold">{p.label}</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                    {p.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo evidence upload simulation */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-4">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Attach Reference Photos
          </Label>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {attachedPhotos.map((photo, i) => (
              <div
                key={i}
                className="relative rounded-xl overflow-hidden border border-border h-24 bg-secondary"
              >
                <img src={photo} alt="attachment" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(i)}
                  className="absolute top-1.5 right-1.5 rounded-full bg-destructive text-destructive-foreground p-1 hover:opacity-95 shadow"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}

            {attachedPhotos.length < 3 && (
              <button
                type="button"
                onClick={handleAttachPhoto}
                className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border hover:border-primary/40 hover:bg-secondary/20 h-24 transition-all cursor-pointer"
              >
                <Camera className="h-6 w-6 text-muted-foreground" />
                <span className="text-xs font-semibold text-muted-foreground mt-1">Add Photo</span>
                <span className="text-[9px] text-muted-foreground">
                  {attachedPhotos.length}/3 attached
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: "/work-orders" })}
            className="flex-1 py-6 font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1 py-6 bg-primary text-primary-foreground font-semibold hover:opacity-90 shadow-lg"
          >
            Submit Work Order
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
