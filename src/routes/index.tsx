import { createFileRoute, Link, useNavigate, Navigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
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
  BedDouble,
  Boxes,
  Wrench,
  Hotel,
  Warehouse,
  Home,
  BriefcaseBusiness,
  House,
  Users,
  ClipboardCheck,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { GrayworkLogo } from "@/components/graywork-logo";
import { PriorityBadge, StatusPill } from "@/components/priority-badge";
import { useAuth } from "@/hooks/use-auth";
import {
  getTasks,
  saveTasks,
  priorityRank,
  todayLabel,
  Task,
  rooms,
  inventoryItems,
  housekeepingItems,
  maintenanceAssets,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Graywork · Multi-Facility Operations" },
      {
        name: "description",
        content:
          "A multi-tenant facility operations platform for hotels, apartments, offices, warehouses and guest houses.",
      },
    ],
  }),
  component: DashboardEntry,
});

function DashboardEntry() {
  const { user, loading, isLoggedIn } = useAuth();

  // Keep the splash on screen for a minimum duration so the logo entrance
  // animation is actually seen, even if auth resolves instantly.
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setMinTimeElapsed(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  if (loading || !minTimeElapsed) {
    return <SplashScreen />;
  }

  if (!isLoggedIn) {
    return <FacilitySplash />;
  }

  if (user?.role === "Guest") {
    return <GuestLanding />;
  }

  if (user?.role === "Security") {
    return <SecurityLanding />;
  }

  return user?.role === "Worker" ? <WorkerDashboard /> : <ManagerDashboard />;
}

/* ==========================================================================
   APP LAUNCH SPLASH SCREEN
   Shown once, briefly, while auth resolves. This is the ONLY place the logo
   plays its entrance animation — everywhere else it's static.
   ========================================================================== */
function SplashScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-primary to-[oklch(0.32_0.01_250)]">
      <div className="flex flex-col items-center gap-4">
        <GrayworkLogo showWordmark={true} tone="light" size={64} animate={true} />
        <div className="h-1 w-24 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full w-1/3 animate-splash-loading rounded-full bg-accent" />
        </div>
      </div>
    </div>
  );
}

const facilityTypes = [
  { label: "Hotels & Resorts", icon: Hotel, name: "Rivergate Hotel & Resort" },
  { label: "Warehouse & Factories", icon: Warehouse, name: "Graydock Warehouse" },
  { label: "Apartment Building", icon: Home, name: "Rivergate Apartments" },
  { label: "Office Buildings", icon: BriefcaseBusiness, name: "Dawn Tower Offices" },
  { label: "Guest House", icon: House, name: "Rivergate Guest House" },
];

function FacilitySplash() {
  const navigate = useNavigate();
  const [selectedFacility, setSelectedFacility] = useState(facilityTypes[0]);
  const [justSelected, setJustSelected] = useState<string | null>(null);

  function continueTo(path: "/sign-in" | "/sign-up") {
    localStorage.setItem("graywork_facility_name", selectedFacility.name);
    localStorage.setItem("graywork_facility_type", selectedFacility.label);
    navigate({ to: path });
  }

  function selectFacility(facility: (typeof facilityTypes)[number]) {
    setSelectedFacility(facility);
    setJustSelected(facility.label);
    window.setTimeout(() => setJustSelected(null), 650);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-12 lg:py-20 flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          {/* Static logo — animation only plays on the app launch splash screen */}
          <div className="mb-7">
            <GrayworkLogo showWordmark={true} tone="dark" size={44} animate={false} />
          </div>

          <div
            className="animate-fade-in-up flex flex-col items-center lg:items-start w-full"
            style={{ animationDelay: "0.5s", animationFillMode: "both" }}
          >
            <h1 className="max-w-xl text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground leading-[1.1]">
              Operate properties.
              <br />
              <span className="bg-gradient-to-r from-accent to-[oklch(0.72_0.17_55)] bg-clip-text text-transparent">
                Flawlessly
              </span>
              <span className="text-accent">.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-muted-foreground">
              The mobile-first control center for modern facility teams. Manage real-time occupancy,
              automate housekeeping checklists, coordinate technicians, and organize spare stock
              from one interface.
            </p>

            <div className="mt-8 flex flex-col gap-3 w-full max-w-md mx-auto lg:mx-0 lg:flex-row lg:items-center lg:gap-6 lg:max-w-none">
              <Button
                size="lg"
                onClick={() => continueTo("/sign-in")}
                className="w-full py-6 text-sm font-bold shadow-[var(--shadow-elevated)] cursor-pointer lg:w-auto lg:px-8"
              >
                Continue to sign in
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => continueTo("/sign-up")}
                className="w-full py-6 text-sm font-bold bg-card border border-border hover:bg-secondary cursor-pointer lg:w-auto lg:py-0 lg:px-0 lg:bg-transparent lg:border-0 lg:hover:bg-transparent lg:hover:underline lg:shadow-none text-muted-foreground hover:text-foreground lg:h-auto lg:text-sm"
              >
                Set up a new facility instead
              </Button>
            </div>
          </div>
        </div>

        <div
          className="animate-fade-in-up flex items-center justify-center select-none"
          style={{ animationDelay: "0.7s", animationFillMode: "both" }}
        >
          <img
            src="/facility_hero_graphic.png"
            alt="Facility Operations Dashboard"
            className="w-full max-w-lg h-auto object-contain select-none dark:invert"
          />
        </div>
      </div>
    </main>
  );
}

function GuestLanding() {
  return <Navigate to="/guest-dashboard" replace />;
}

function SecurityLanding() {
  return <Navigate to="/gate-portal" replace />;
}

/* ==========================================================================
   1. FACILITY MANAGER DASHBOARD
   ========================================================================== */
function ManagerDashboard() {
  const { user } = useAuth();
  const [tasksList, setTasksList] = useState<Task[]>(() => getTasks());
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    const handleSync = () => setTasksList(getTasks());
    window.addEventListener("storage", handleSync);
    return () => window.removeEventListener("storage", handleSync);
  }, []);

  const stats = {
    active: tasksList.filter((t) => t.status === "active").length,
    overdue: tasksList.filter((t) => t.status === "overdue").length,
    pending: tasksList.filter((t) => t.status === "pending").length,
    completed: tasksList.filter((t) => t.status === "completed").length,
    occupied: rooms.filter((room) => room.status === "occupied").length,
    vacant: rooms.filter((room) => room.status === "vacant").length,
    openMaintenance: tasksList.filter(
      (t) => t.category === "Maintenance" && t.status !== "completed",
    ).length,
    completedMaintenance: tasksList.filter(
      (t) => t.category === "Maintenance" && t.status === "completed",
    ).length,
    housekeepingDue: housekeepingItems.filter((item) => item.status !== "complete").length,
    inspectionsDue: tasksList.filter((t) => t.category === "Inspection" && t.status !== "completed")
      .length,
    missingInventory: inventoryItems.filter((item) => item.status === "missing").length,
    escalated:
      maintenanceAssets.filter((asset) => asset.status === "escalated").length +
      tasksList.filter((t) => t.status === "overdue").length,
  };

  const priorityTasks = [...tasksList]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority))
    .slice(0, 5);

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
      to: "/invite-guest" as const,
      tone: "muted" as const,
    },
    {
      label: "Report issue",
      sub: "Escalate blocker",
      icon: AlertTriangle,
      to: "/alerts" as const,
      tone: "muted" as const,
    },
  ];

  const STAT_CARDS = [
    {
      key: "rooms",
      label: "Occupied / Vacant",
      icon: BedDouble,
      tone: "text-primary bg-primary/10",
      to: "/rooms" as const,
      value: `${stats.occupied}/${stats.vacant}`,
      note: "Rooms",
    },
    {
      key: "maintenance",
      label: "Open / Completed",
      icon: Wrench,
      tone: "text-destructive bg-destructive/10",
      to: "/maintenance" as const,
      value: `${stats.openMaintenance}/${stats.completedMaintenance}`,
      note: "Maintenance",
    },
    {
      key: "housekeeping",
      label: "Housekeeping",
      icon: ClipboardCheck,
      tone: "text-warning-foreground bg-warning/20",
      to: "/housekeeping" as const,
      value: stats.housekeepingDue,
      note: `${stats.inspectionsDue} inspections due`,
    },
    {
      key: "inventory",
      label: "Missing inventory",
      icon: Boxes,
      tone: "text-success-foreground bg-success/20",
      to: "/inventory" as const,
      value: stats.missingInventory,
      note: "Missing items",
    },
    {
      key: "escalated",
      label: "Escalated issues",
      icon: AlertTriangle,
      tone: "text-destructive bg-destructive/10",
      to: "/alerts" as const,
      value: stats.escalated,
      note: "Needs attention",
    },
    {
      key: "personnel",
      label: "Personnel",
      icon: Users,
      tone: "text-primary bg-primary/10",
      to: "/personnel" as const,
      value: "5",
      note: "Workers grouped",
    },
  ] as const;

  return (
    <AppShell title="Overview">
      <section className="mb-6 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {todayLabel()}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Operations overview
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Building2 className="h-3.5 w-3.5" />
              {user?.facility || "Rivergate Staff Residence"}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-secondary/50 px-3 py-2">
              <p className="text-lg font-bold">{tasksList.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Orders</p>
            </div>
            <div className="rounded-xl bg-secondary/50 px-3 py-2">
              <p className="text-lg font-bold">{stats.occupied + stats.vacant}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Rooms</p>
            </div>
            <div className="rounded-xl bg-secondary/50 px-3 py-2">
              <p className="text-lg font-bold">{stats.escalated}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Escalated
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Responsive Quick actions */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Quick actions
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {QUICK_ACTIONS.map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.label}
                to={a.to}
                className={cn(
                  "group relative flex items-center sm:flex-col sm:items-start justify-between sm:justify-between overflow-hidden rounded-2xl p-4 text-left transition-all active:scale-[0.98] gap-4 sm:gap-0 cursor-pointer",
                  a.tone === "primary"
                    ? "bg-gradient-to-br from-primary to-[oklch(0.32_0.01_250)] text-primary-foreground shadow-[var(--shadow-elevated)]"
                    : "border border-border bg-card text-card-foreground hover:border-primary/20 hover:shadow-[var(--shadow-card)]",
                )}
              >
                <div
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                    a.tone === "primary"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="mt-0 sm:mt-6 flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight">{a.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-[11px]",
                      a.tone === "primary" ? "text-primary-foreground/70" : "text-muted-foreground",
                    )}
                  >
                    {a.sub}
                  </p>
                </div>
                <ArrowUpRight
                  className={cn(
                    "h-4 w-4 shrink-0 sm:absolute sm:right-3 sm:top-3 opacity-65 sm:opacity-0 transition-opacity group-hover:opacity-100",
                    a.tone === "primary" ? "text-primary-foreground" : "text-muted-foreground",
                  )}
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Clickable Overview stats */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Overview
          </h2>
          <span className="text-xs text-muted-foreground">Last 30 days</span>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {STAT_CARDS.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.key}
                to={s.to}
                className="group block rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:border-accent hover:shadow-[var(--shadow-elevated)]"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-lg transition-transform group-hover:scale-105",
                      s.tone,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-0.5">
                    {s.label}{" "}
                    <ArrowUpRight className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>
              </Link>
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

        <ul className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] divide-y divide-border">
          {priorityTasks.map((t) => (
            <li key={t.id}>
              <button
                onClick={() => setSelectedTask(t)}
                className="w-full text-left p-4 transition-colors hover:bg-secondary/50 cursor-pointer flex flex-col sm:flex-row sm:items-center gap-3"
              >
                {/* Category block & Core title row */}
                <div className="flex items-center gap-3 w-full sm:w-auto flex-1 min-w-0">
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
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[9px] font-bold text-muted-foreground">
                        {t.id}
                      </span>
                      <span className="text-[10px] text-muted-foreground">· {t.location}</span>
                    </div>
                    <p className="text-sm font-bold text-foreground mt-0.5 leading-tight">
                      {t.title}
                    </p>
                  </div>
                </div>

                {/* Sub-row or right column: metadata details */}
                <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto pt-2 sm:pt-0 border-t border-dashed border-border sm:border-0 gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <PriorityBadge priority={t.priority} />
                    <StatusPill status={t.status} />
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-medium tracking-tight",
                      t.status === "overdue" && "text-destructive font-semibold",
                      t.status === "active" && "text-primary/95",
                      t.status === "pending" && "text-warning-foreground",
                      t.status === "completed" && "text-success-foreground",
                    )}
                  >
                    {t.status === "overdue"
                      ? "Overdue • Action required"
                      : t.status === "active"
                        ? `Assigned: ${t.assignee} · ${t.createdAt}`
                        : t.status === "pending"
                          ? "Awaiting manager sign-off"
                          : "Verified complete"}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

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
                <p className="text-muted-foreground mt-1 leading-relaxed bg-secondary/30 p-3 rounded-lg border border-border">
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
            </div>
          </SheetContent>
        </Sheet>
      )}
    </AppShell>
  );
}

/* ==========================================================================
   2. WORKER DASHBOARD (TECHNICIAN OPERATIONAL SCREEN)
   ========================================================================= */
function WorkerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tasksList, setTasksList] = useState<Task[]>(() => getTasks());
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [notes, setNotes] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<string>("");

  // Sync tasks on storage events
  useEffect(() => {
    const handleSync = () => setTasksList(getTasks());
    window.addEventListener("storage", handleSync);
    return () => window.removeEventListener("storage", handleSync);
  }, []);

  // Tick active task timers every second
  useEffect(() => {
    const activeTasks = tasksList.filter((t) => t.timerActive);
    if (activeTasks.length === 0) return;

    const interval = setInterval(() => {
      setTasksList((current) =>
        current.map((t) => {
          if (t.timerActive) {
            return {
              ...t,
              timerSeconds: (t.timerSeconds || 0) + 1,
            };
          }
          return t;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [tasksList]);

  const myTasks = tasksList.filter(
    (t) =>
      t.assignee.toLowerCase().includes("ibrahim") || 
      t.assignee.toLowerCase().includes("worker") ||
      t.assignee.toLowerCase().includes("tunde")
  );

  const activeCount = myTasks.filter((t) => t.status === "active" || t.status === "pending" || t.status === "in_progress").length;
  const completedCount = myTasks.filter((t) => t.status === "completed").length;
  const inProgressCount = myTasks.filter((t) => t.status === "in_progress").length;

  const totalLoggedSeconds = myTasks.reduce((acc, t) => acc + (t.timerSeconds || 0), 0);
  const runningTask = myTasks.find((t) => t.timerActive);

  function startJobTimer(taskId: string) {
    const updated = tasksList.map((t) => {
      if (t.id === taskId) {
        return { 
          ...t, 
          timerActive: true, 
          status: "in_progress" as const,
          timerSeconds: t.timerSeconds || 0
        };
      }
      // Pause other timers (only one active ticking job timer allowed at a time)
      if (t.timerActive) {
        return { ...t, timerActive: false };
      }
      return t;
    });
    setTasksList(updated);
    saveTasks(updated);
    toast.success("Timer started for this job.", {
      description: "Work session is now active."
    });
  }

  function pauseJobTimer(taskId: string) {
    const updated = tasksList.map((t) => {
      if (t.id === taskId) {
        return { ...t, timerActive: false };
      }
      return t;
    });
    setTasksList(updated);
    saveTasks(updated);
    toast.info("Timer paused.");
  }

  const handleCompleteWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    const finalPhoto =
      selectedPhoto ||
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60";

    const updatedTasks = tasksList.map((t) => {
      if (t.id === selectedTask.id) {
        return {
          ...t,
          status: "completed" as const,
          timerActive: false, // Ensure timer stops
          verificationNotes: notes || "Work checked and completed by field technician.",
          verificationPhoto: finalPhoto,
        };
      }
      return t;
    });

    setTasksList(updatedTasks);
    saveTasks(updatedTasks);
    setSelectedTask(null);
    setNotes("");
    setSelectedPhoto("");
    toast.success("Work Verification Submitted!", {
      description: "Job marked as completed. Timer saved.",
      action: {
        label: "View logs",
        onClick: () => navigate({ to: "/work-orders" }),
      },
    });
  };

  const formatTime = (total: number) => {
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <AppShell title="My Shift">
      {/* Shift status card with running session timer */}
      <section className="mb-6 rounded-2xl border border-border bg-gradient-to-br from-sidebar to-sidebar-accent p-5 text-white shadow-[var(--shadow-elevated)] relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 h-32 w-32 rounded-full bg-accent/10 blur-xl pointer-events-none" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-widest text-accent bg-accent/20 px-2.5 py-0.5 rounded-full">
                Shift Active
              </span>
              <span className="text-[10px] font-mono text-white/50">Tech ID: TECH-204</span>
            </div>
            <h1 className="text-2xl font-bold mt-2">Welcome, {user?.firstName || "Technician"}</h1>
            <p className="text-xs text-white/70 mt-1">
              {user?.facility || "Rivergate Staff Residence"} · Operations Duty
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-3 rounded-xl bg-white/5 border border-white/10 p-3 w-full sm:w-auto self-start sm:self-center">
            <div className="text-left sm:text-right">
              <p className="text-[9px] uppercase font-bold text-accent tracking-wider">
                {runningTask ? "Ticking Job Timer" : "Shift Timer Paused"}
              </p>
              <p className="font-mono text-sm font-bold tracking-widest mt-0.5">
                {runningTask ? formatTime(runningTask.timerSeconds || 0) : "00:00:00"}
              </p>
            </div>
            {runningTask ? (
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
              </span>
            ) : (
              <span className="h-3 w-3 rounded-full bg-white/20" />
            )}
          </div>
        </div>
      </section>

      {/* Shift stats indicators */}
      <div className="grid grid-cols-2 gap-3 mb-6 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-muted-foreground uppercase font-bold">Queue Jobs</p>
          <p className="text-2xl font-extrabold mt-1">{activeCount}</p>
          <span className="text-[10px] text-muted-foreground font-medium">Assigned to you</span>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-muted-foreground uppercase font-bold">In Progress</p>
          <p className="text-2xl font-extrabold text-accent mt-1">{inProgressCount}</p>
          <span className="text-[10px] text-muted-foreground font-medium">Running timers</span>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-muted-foreground uppercase font-bold">Completed</p>
          <p className="text-2xl font-extrabold text-success-foreground mt-1">{completedCount}</p>
          <span className="text-[10px] text-muted-foreground font-medium">Finished jobs</span>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-muted-foreground uppercase font-bold">Shift Logged</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{formatTime(totalLoggedSeconds)}</p>
          <span className="text-[10px] text-muted-foreground font-medium">Total time today</span>
        </div>
      </div>

      {/* Job list operations queue */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Assigned Tasks Queue
        </h2>
        <ul className="space-y-3">
          {myTasks.map((t) => {
            const isTicking = t.timerActive;
            const hasStarted = (t.timerSeconds || 0) > 0;
            return (
              <li key={t.id}>
                <article
                  className={cn(
                    "rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] transition-all flex flex-col md:flex-row md:items-center md:justify-between gap-4",
                    isTicking ? "border-accent/40 ring-1 ring-accent/15 bg-accent/[0.01]" : "border-border"
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] font-bold text-muted-foreground">
                        {t.id}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">
                        · {t.category}
                      </span>
                      {isTicking && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full animate-pulse">
                          <Timer className="h-3 w-3" />
                          TICKING
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm leading-tight text-foreground">{t.title}</h3>
                    <p className="text-xs text-muted-foreground">{t.location}</p>
                    
                    {/* Timer values displayed on the card */}
                    {hasStarted && (
                      <div className="flex items-center gap-1.5 pt-1 text-xs">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-semibold text-muted-foreground">
                          Logged Time: <strong className="font-mono text-foreground">{formatTime(t.timerSeconds || 0)}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-border">
                    <div className="flex flex-col items-end gap-1.5 mr-2">
                      <PriorityBadge priority={t.priority} />
                      <StatusPill status={t.status} />
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                      {t.status !== "completed" ? (
                        <>
                          {isTicking ? (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => pauseJobTimer(t.id)}
                              className="flex-1 md:flex-none border-border font-bold text-xs h-9 cursor-pointer"
                            >
                              Pause Timer
                            </Button>
                          ) : (
                            <Button 
                              size="sm" 
                              onClick={() => startJobTimer(t.id)}
                              className="flex-1 md:flex-none bg-accent hover:opacity-90 text-accent-foreground font-bold text-xs h-9 cursor-pointer"
                            >
                              Start Work
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => setSelectedTask(t)}
                            className="flex-1 md:flex-none font-bold text-xs h-9 cursor-pointer"
                          >
                            Verify & Complete
                          </Button>
                        </>
                      ) : (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => setSelectedTask(t)}
                          className="flex-1 md:flex-none font-semibold text-xs h-9 cursor-pointer"
                        >
                          View Report
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
          {myTasks.length === 0 && (
            <li className="rounded-2xl border-2 border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No tasks assigned to your shift queue today.
            </li>
          )}
        </ul>
      </section>

      {/* Completion verification sheet */}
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
                Location: <strong>{selectedTask.location}</strong>
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 py-5 text-sm">
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Job Description
                </Label>
                <p className="text-muted-foreground mt-1 leading-relaxed bg-secondary/35 p-3 rounded-lg border border-border">
                  {selectedTask.details || "No additional description provided."}
                </p>
              </div>

              {/* Sync check: Active job timer details in the sheet view */}
              <div className="bg-secondary/40 p-4 rounded-xl border border-border flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-foreground uppercase tracking-wider">Job Duration Logging</h4>
                  <p className="text-2xl font-bold font-mono tracking-widest mt-1 text-foreground">
                    {formatTime(selectedTask.timerSeconds || 0)}
                  </p>
                </div>
                {selectedTask.status !== "completed" && (
                  <div className="flex gap-2">
                    {selectedTask.timerActive ? (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => pauseJobTimer(selectedTask.id)}
                        className="font-semibold text-xs cursor-pointer"
                      >
                        Pause Timer
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        onClick={() => startJobTimer(selectedTask.id)}
                        className="font-bold text-xs bg-accent text-accent-foreground cursor-pointer"
                      >
                        Start Timer
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {selectedTask.status !== "completed" ? (
                <form
                  onSubmit={handleCompleteWork}
                  className="space-y-4 border-t border-border pt-4"
                >
                  <h3 className="font-bold text-sm text-foreground flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    Submit Completion Evidence
                  </h3>

                  <div className="space-y-1.5">
                    <Label htmlFor="resNotes">Completion Notes</Label>
                    <Textarea
                      id="resNotes"
                      required
                      placeholder="Describe parts replaced, compressor checked, wifi rebooted, or cleaning checklist finished..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="bg-background min-h-24 resize-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Attach Verification Photo</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {[
                        {
                          label: "AC Repair",
                          url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500",
                        },
                        {
                          label: "Plumbing",
                          url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500",
                        },
                        {
                          label: "Cleaning",
                          url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500",
                        },
                      ].map((photo) => (
                        <button
                          key={photo.label}
                          type="button"
                          onClick={() => setSelectedPhoto(photo.url)}
                          className={cn(
                            "rounded-lg overflow-hidden border-2 h-16 relative bg-black cursor-pointer",
                            selectedPhoto === photo.url
                              ? "border-accent scale-[1.03]"
                              : "border-border opacity-70",
                          )}
                        >
                          <img
                            src={photo.url}
                            alt={photo.label}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 left-1 bg-black/70 text-[8px] text-white px-1 py-0.2 rounded font-semibold truncate max-w-full">
                            {photo.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-success text-success-foreground hover:bg-success/90 font-bold mt-4 h-11 cursor-pointer shadow"
                  >
                    Complete Job & Stop Timer
                  </Button>
                </form>
              ) : (
                <div className="border-t border-border pt-4 space-y-3">
                  <Label className="text-xs uppercase tracking-wider text-success font-bold flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Completion Evidence
                  </Label>
                  <p className="text-xs text-muted-foreground italic bg-secondary/35 p-3 rounded-lg border border-border">
                    "{selectedTask.verificationNotes || "Work completed successfully."}"
                  </p>
                  {selectedTask.verificationPhoto && (
                    <div className="rounded-xl overflow-hidden border border-border bg-black max-h-56">
                      <img
                        src={selectedTask.verificationPhoto}
                        alt="Verification"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </AppShell>
  );
}
