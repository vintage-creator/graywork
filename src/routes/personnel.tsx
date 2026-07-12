import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { 
  Clock, 
  MailPlus, 
  Search, 
  UserCog, 
  ClipboardList, 
  SlidersHorizontal, 
  UserCheck, 
  UserX,
  X,
  Plus,
  ShieldCheck,
  CheckCircle2,
  CalendarCheck2
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  personnel,
  type Personnel,
  type PersonnelRole,
  type PersonnelStatus,
} from "@/lib/mock-data";

export const Route = createFileRoute("/personnel")({
  head: () => ({
    meta: [
      { title: "Personnel · Graywork" },
      { name: "description", content: "Facility worker list, role assignment and availability." },
    ],
  }),
  component: PersonnelPage,
});

const groups: PersonnelRole[] = ["Technicians", "Kitchen Staff", "Security", "Drivers"];

const INITIAL_STAFF_TASKS = [
  { id: "st-1", label: "Shift briefing for technicians" },
  { id: "st-2", label: "Audit active technician timers" },
  { id: "st-3", label: "Verify kitchen staff hygiene logs" },
  { id: "st-4", label: "Approve pending invite links" },
  { id: "st-5", label: "Check security check-in schedule" },
];

function PersonnelPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [people, setPeople] = useState<Personnel[]>(personnel);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  
  // Tab and Dropdown Filters
  const [activeTab, setActiveTab] = useState<"all" | "on-duty" | "off-duty" | "available-for-tasks">("all");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("all");
  
  // Management Sheet State
  const [editingPerson, setEditingPerson] = useState<Personnel | null>(null);
  const [editRole, setEditRole] = useState<PersonnelRole>("Technicians");
  const [editStatus, setEditStatus] = useState<PersonnelStatus>("available");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskTimer, setTaskTimer] = useState("30m");

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<PersonnelRole>("Technicians");

  // Filter logic
  const filtered = people
    .filter((person) => {
      // Role filter
      if (selectedRoleFilter !== "all" && person.role !== selectedRoleFilter) {
        return false;
      }
      
      // Tab filter
      if (activeTab === "on-duty") {
        return person.status === "available" || person.status === "resumed";
      }
      if (activeTab === "off-duty") {
        return person.status === "closed";
      }
      if (activeTab === "available-for-tasks") {
        return person.status === "available" && !person.currentTask;
      }
      return true;
    })
    .filter((person) =>
      `${person.name} ${person.role} ${person.currentTask || ""}`
        .toLowerCase()
        .includes(q.toLowerCase()),
    );

  function toggleTask(taskId: string) {
    setCompletedTasks((current) => ({
      ...current,
      [taskId]: !current[taskId],
    }));
  }

  function handleOpenManageSheet(person: Personnel) {
    setEditingPerson(person);
    setEditRole(person.role);
    setEditStatus(person.status);
    setTaskTitle(person.currentTask || "");
    setTaskTimer(person.timer || "30m");
  }

  function handleSaveManageSheet(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPerson) return;

    // If task is entered, force status to resumed
    let finalStatus = editStatus;
    let finalTask = taskTitle.trim() ? taskTitle.trim() : undefined;
    let finalTimer = taskTitle.trim() ? taskTimer : undefined;

    if (finalTask && editStatus === "closed") {
      toast.error("Cannot assign active task to off-duty worker.");
      return;
    }

    setPeople((current) =>
      current.map((p) =>
        p.id === editingPerson.id
          ? {
              ...p,
              role: editRole,
              status: finalStatus,
              currentTask: finalTask,
              timer: finalTimer,
            }
          : p,
      ),
    );

    toast.success("Personnel profile updated successfully.");
    setEditingPerson(null);
  }

  function handleSendInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // Mock adding newly invited person to directory
    const newWorker: Personnel = {
      id: `p-${Date.now()}`,
      name: inviteEmail.split("@")[0].replace(".", " "),
      phone: "+234 " + Math.floor(8000000000 + Math.random() * 1999999999),
      role: inviteRole,
      status: "closed",
    };

    setPeople([newWorker, ...people]);
    toast.success("Invite sent successfully!", {
      description: `Technician onboarding link sent to ${inviteEmail}.`
    });
    setInviteEmail("");
    setShowInviteModal(false);
  }

  return (
    <AppShell title="Personnel">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Personnel</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage worker roles, shifts, task timers, and onboarding invites.
          </p>
        </div>
        <Button
          onClick={() => setShowInviteModal(true)}
          className="cursor-pointer font-bold shadow-sm"
        >
          <MailPlus className="h-4 w-4 mr-1.5" />
          Invite personnel
        </Button>
      </div>

      {/* Staff Management To-Do List */}
      <section className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
          <ClipboardList className="h-4 w-4 text-accent" />
          Staff Operations checklist
        </h2>
        <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {INITIAL_STAFF_TASKS.map((task) => (
            <label
              key={task.id}
              className={cn(
                "flex items-center gap-2 rounded-xl bg-secondary/35 p-2.5 text-xs font-medium cursor-pointer transition-all hover:bg-secondary/55",
                completedTasks[task.id] && "text-muted-foreground line-through opacity-75"
              )}
            >
              <Checkbox
                checked={!!completedTasks[task.id]}
                onCheckedChange={() => toggleTask(task.id)}
              />
              {task.label}
            </label>
          ))}
        </div>
      </section>

      {/* Filters & Control Area */}
      <div className="mb-5 space-y-4">
        {/* Search & Role Select */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search personnel by name, role, or active task..."
              className="pl-9 bg-card w-full"
            />
          </div>
          
          <div className="w-full sm:w-[200px]">
            <Select value={selectedRoleFilter} onValueChange={setSelectedRoleFilter}>
              <SelectTrigger className="bg-card w-full">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {groups.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filters Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-2.5">
          {[
            { id: "all", label: "All Staff", count: people.length },
            { id: "on-duty", label: "On Duty", count: people.filter(p => p.status === "available" || p.status === "resumed").length },
            { id: "off-duty", label: "Off Duty", count: people.filter(p => p.status === "closed").length },
            { id: "available-for-tasks", label: "Idle / Available", count: people.filter(p => p.status === "available" && !p.currentTask).length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "px-3 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer flex items-center gap-1.5",
                activeTab === tab.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/20",
              )}
            >
              {tab.label}
              <span className={cn(
                "text-[10px] px-1.5 py-0.2 rounded-full",
                activeTab === tab.id ? "bg-primary-foreground/25 text-primary-foreground" : "bg-secondary text-muted-foreground"
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Workers Directory List Grid */}
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground bg-card">
            No personnel found matching your filters.
          </div>
        ) : (
          filtered.map((person) => (
            <article
              key={person.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] hover:border-accent/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-xs font-bold text-foreground">
                      {person.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground leading-tight">{person.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{person.phone}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge variant={person.status === "available" ? "default" : person.status === "resumed" ? "secondary" : "outline"}>
                      {person.status === "available" ? "Available" : person.status === "resumed" ? "On Shift" : "Off Duty"}
                    </Badge>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      {person.role}
                    </span>
                  </div>
                </div>

                {person.currentTask ? (
                  <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-secondary/50 p-2.5 text-xs text-foreground font-semibold">
                    <Clock className="h-4 w-4 text-accent shrink-0 animate-pulse" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-foreground">Task: {person.currentTask}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Time remaining: {person.timer}</p>
                    </div>
                  </div>
                ) : person.status === "available" ? (
                  <div className="mt-3.5 flex items-center gap-1.5 rounded-xl bg-success/10 border border-success/20 p-2.5 text-xs text-success-foreground font-medium">
                    <UserCheck className="h-4 w-4 text-success-foreground shrink-0" />
                    Ready for work assignment
                  </div>
                ) : (
                  <div className="mt-3.5 flex items-center gap-1.5 rounded-xl bg-muted/40 p-2.5 text-xs text-muted-foreground font-medium">
                    <UserX className="h-4 w-4 text-muted-foreground shrink-0" />
                    Off shift
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-border pt-3.5 flex justify-end">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => handleOpenManageSheet(person)}
                  className="cursor-pointer text-xs"
                >
                  <UserCog className="h-3.5 w-3.5 mr-1" />
                  Manage Profile
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Manage Personnel Sheet Editor */}
      <Sheet open={!!editingPerson} onOpenChange={(open) => !open && setEditingPerson(null)}>
        <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <UserCog className="h-5 w-5 text-accent" />
              Manage Staff
            </SheetTitle>
            <SheetDescription className="text-left text-xs text-muted-foreground mt-1">
              Update {editingPerson?.name}'s role assignment, shift availability, and task work order dispatch.
            </SheetDescription>
          </SheetHeader>

          {editingPerson && (
            <form onSubmit={handleSaveManageSheet} className="space-y-5 py-5 text-sm">
              <div className="space-y-1.5">
                <Label>Shift Status</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "available", label: "Available", color: "bg-success" },
                    { id: "resumed", label: "Resumed", color: "bg-primary" },
                    { id: "closed", label: "Closed / Off", color: "bg-muted-foreground" },
                  ].map((s) => {
                    const active = editStatus === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setEditStatus(s.id as PersonnelStatus)}
                        className={cn(
                          "py-2.5 px-1 text-xs font-bold rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-1.5",
                          active
                            ? "border-accent bg-accent/10 ring-2 ring-accent/20"
                            : "border-border bg-background text-muted-foreground hover:bg-secondary/40",
                        )}
                      >
                        <div className={cn("h-1.5 w-1.5 rounded-full", s.color)} />
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Department / Role</Label>
                <Select value={editRole} onValueChange={(val) => setEditRole(val as PersonnelRole)}>
                  <SelectTrigger className="bg-background w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((roleOpt) => (
                      <SelectItem key={roleOpt} value={roleOpt}>
                        {roleOpt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Task Dispatch Section */}
              <div className="border-t border-border pt-4 space-y-4">
                <h3 className="font-bold text-sm flex items-center gap-1.5 text-foreground">
                  <Clock className="h-4 w-4 text-accent" />
                  Task Dispatch (associated timer ⏱️)
                </h3>
                
                <div className="space-y-1.5">
                  <Label htmlFor="taskTitle">Active Task Title</Label>
                  <Input
                    id="taskTitle"
                    placeholder="e.g. Repair Block B electrical panel"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="bg-background"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Leave blank if worker has no active task assignment.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label>Estimate Duration</Label>
                  <Select value={taskTimer} onValueChange={setTaskTimer}>
                    <SelectTrigger className="bg-background w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15m">15 Minutes</SelectItem>
                      <SelectItem value="30m">30 Minutes</SelectItem>
                      <SelectItem value="45m">45 Minutes</SelectItem>
                      <SelectItem value="1h">1 Hour</SelectItem>
                      <SelectItem value="2h">2 Hours</SelectItem>
                      <SelectItem value="4h">4 Hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setEditingPerson(null)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" className="cursor-pointer font-bold shadow-sm">
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>

      {/* Invite Personnel Dialog Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-elevated)] space-y-4 animate-scale-up mx-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
                <MailPlus className="h-5 w-5 text-accent animate-pulse" />
                Invite Technician / Personnel
              </h2>
              <button 
                onClick={() => setShowInviteModal(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="inviteEmail">Worker Email Address</Label>
                <Input
                  id="inviteEmail"
                  type="email"
                  required
                  placeholder="e.g. technician@graywork.example"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Department Assignment</Label>
                <Select value={inviteRole} onValueChange={(val) => setInviteRole(val as PersonnelRole)}>
                  <SelectTrigger className="bg-background w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((grpOpt) => (
                      <SelectItem key={grpOpt} value={grpOpt}>
                        {grpOpt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowInviteModal(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" className="cursor-pointer font-bold shadow-sm">
                  Send Invite Link
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
