import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { 
  BellRing, 
  Car, 
  ClipboardPlus, 
  DoorOpen, 
  Utensils, 
  X, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ClipboardList,
  UtensilsCrossed,
  Sparkles,
  ConciergeBell
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useAuth } from "@/hooks/use-auth";
import { getTasks, saveTasks, Task, getRooms, saveRooms } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/guest-dashboard")({
  head: () => ({
    meta: [
      { title: "Guest Portal · Graywork" },
      { name: "description", content: "Guest room services, errands, check-in and check-out." },
    ],
  }),
  component: GuestDashboard,
});

interface GuestRequest {
  id: string;
  type: "Kitchen" | "Errand" | "Room Service" | "Maintenance";
  title: string;
  details: string;
  status: "pending" | "in_progress" | "completed";
  timestamp: string;
  taskId?: string; // Links to shared Work Orders database if Maintenance
}

function GuestDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeSheet, setActiveSheet] = useState<"kitchen" | "errand" | "service" | "issue" | null>(null);

  const state = useRouterState();
  const actionParam = (state.location.search as any)?.action;

  useEffect(() => {
    if (actionParam === "service" || actionParam === "issue" || actionParam === "kitchen" || actionParam === "errand") {
      setActiveSheet(actionParam as any);
    } else {
      setActiveSheet(null);
    }
  }, [actionParam]);

  function closeSheet() {
    setActiveSheet(null);
    navigate({ to: "/guest-dashboard", replace: true });
  }

  // Guest request list
  const [requests, setRequests] = useState<GuestRequest[]>(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("graywork_guest_requests");
      if (data) return JSON.parse(data);
    }
    // Default initial mock requests
    return [
      {
        id: "REQ-402",
        type: "Room Service",
        title: "Linen change & Refill Toiletries",
        details: "Clean sheets and extra soap bars.",
        status: "completed",
        timestamp: "Yesterday, 3:45 PM",
      },
      {
        id: "REQ-403",
        type: "Kitchen",
        title: "Dinner order: Jollof Rice & Grilled Chicken",
        details: "Spice level: Medium. No onions.",
        status: "completed",
        timestamp: "Yesterday, 7:15 PM",
      }
    ];
  });

  // Sync maintenance request statuses with manager work orders
  useEffect(() => {
    const tasks = getTasks();
    let changed = false;
    const updated = requests.map((req) => {
      if (req.type === "Maintenance" && req.taskId) {
        const matchedTask = tasks.find((t) => t.id === req.taskId);
        if (matchedTask && matchedTask.status === "completed" && req.status !== "completed") {
          changed = true;
          return { ...req, status: "completed" as const };
        }
      }
      return req;
    });

    if (changed) {
      setRequests(updated);
      localStorage.setItem("graywork_guest_requests", JSON.stringify(updated));
    }
  }, [requests]);

  // Form States
  // Kitchen Order
  const [mealType, setMealType] = useState("Dinner");
  const [dietNote, setDietNote] = useState("");
  const [specialInstruct, setSpecialInstruct] = useState("");

  // Errands
  const [errandType, setErrandType] = useState("Laundry");
  const [errandDetails, setErrandDetails] = useState("");
  const [errandUrgency, setErrandUrgency] = useState("Normal");

  // Room Service Checkboxes
  const [serviceChecks, setServiceChecks] = useState<Record<string, boolean>>({
    towels: true,
    water: true,
    cleaning: false,
    soaps: false,
  });
  const [serviceNote, setServiceNote] = useState("");

  // Maintenance Issue
  const [issueCategory, setIssueCategory] = useState("Maintenance");
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDetails, setIssueDetails] = useState("");
  const [issuePriority, setIssuePriority] = useState<"low" | "medium" | "high">("medium");

  function saveRequestsList(newList: GuestRequest[]) {
    setRequests(newList);
    localStorage.setItem("graywork_guest_requests", JSON.stringify(newList));
  }

  function handleKitchenSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newReq: GuestRequest = {
      id: `REQ-${Math.floor(500 + Math.random() * 499)}`,
      type: "Kitchen",
      title: `${mealType} order request`,
      details: `Diet: ${dietNote || "None"}. Instructions: ${specialInstruct || "None"}.`,
      status: "pending",
      timestamp: "Just now",
    };

    saveRequestsList([newReq, ...requests]);
    toast.success("Kitchen Order Dispatched!", {
      description: "Kitchen staff has received your meal instructions."
    });
    setMealType("Dinner");
    setDietNote("");
    setSpecialInstruct("");
    closeSheet();
  }

  function handleErrandSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!errandDetails.trim()) {
      toast.error("Please enter errand description details.");
      return;
    }
    const newReq: GuestRequest = {
      id: `REQ-${Math.floor(500 + Math.random() * 499)}`,
      type: "Errand",
      title: `${errandType} request`,
      details: `${errandDetails} (Priority: ${errandUrgency})`,
      status: "pending",
      timestamp: "Just now",
    };

    saveRequestsList([newReq, ...requests]);
    toast.success("Errand Runner Dispatched!", {
      description: "An runner has been assigned to your errand request."
    });
    setErrandType("Laundry");
    setErrandDetails("");
    setErrandUrgency("Normal");
    closeSheet();
  }

  function handleServiceSubmit(e: React.FormEvent) {
    e.preventDefault();
    const selectedItems = Object.entries(serviceChecks)
      .filter(([_, checked]) => checked)
      .map(([key]) => key.replace("towels", "Fresh Towels").replace("water", "Bottled Water").replace("cleaning", "Room Clean").replace("soaps", "Toiletries Refill"))
      .join(", ");

    if (!selectedItems && !serviceNote.trim()) {
      toast.error("Please select items or write instructions.");
      return;
    }

    const newReq: GuestRequest = {
      id: `REQ-${Math.floor(500 + Math.random() * 499)}`,
      type: "Room Service",
      title: selectedItems || "Room service request",
      details: serviceNote || "Standard delivery",
      status: "pending",
      timestamp: "Just now",
    };

    // Update Room Needs in Local DB
    const rooms = getRooms();
    const updatedRooms = rooms.map((rm) => {
      if (rm.label.includes("Room 204") || rm.occupant === user?.firstName) {
        return {
          ...rm,
          roomService: selectedItems || "Requested Items",
        };
      }
      return rm;
    });
    saveRooms(updatedRooms);

    saveRequestsList([newReq, ...requests]);
    toast.success("Room Service Logged!", {
      description: "Housekeeping team will deliver the items shortly."
    });
    setServiceChecks({ towels: true, water: true, cleaning: false, soaps: false });
    setServiceNote("");
    closeSheet();
  }

  function handleIssueSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!issueTitle.trim() || !issueDetails.trim()) {
      toast.error("Please describe the maintenance issue.");
      return;
    }

    // 1. Raise real Work Order Task in manager database
    const workOrderId = `WO-${Math.floor(2042 + Math.random() * 100)}`;
    const newWorkOrder: Task = {
      id: workOrderId,
      title: `Guest Report: ${issueTitle}`,
      location: "Block B · Room 204",
      priority: issuePriority,
      status: "active",
      assignee: "Ibrahim K. (Technician)",
      createdAt: "Just now",
      category: "Maintenance",
      details: issueDetails,
    };

    const currentTasks = getTasks();
    saveTasks([newWorkOrder, ...currentTasks]);

    // 2. Add to guest request dashboard timeline
    const newReq: GuestRequest = {
      id: `REQ-${Math.floor(500 + Math.random() * 499)}`,
      type: "Maintenance",
      title: issueTitle,
      details: `Category: ${issueCategory}. Description: ${issueDetails}`,
      status: "pending",
      timestamp: "Just now",
      taskId: workOrderId
    };

    saveRequestsList([newReq, ...requests]);
    toast.success("Issue Reported & Work Order Raised!", {
      description: `Work order ${workOrderId} has been routed to the maintenance technician.`
    });
    
    // Clear forms and sheet
    setIssueTitle("");
    setIssueDetails("");
    setIssueCategory("Maintenance");
    setIssuePriority("medium");
    closeSheet();
  }

  function handleCheckOutRequest() {
    toast.success("Check-out initiated", {
      description: "Keycard deactivated. Housekeeping team dispatched for inspection."
    });

    const newReq: GuestRequest = {
      id: `REQ-${Math.floor(500 + Math.random() * 499)}`,
      type: "Room Service",
      title: "Express Checkout Check",
      details: "Requested room checkout and final keycard return.",
      status: "in_progress",
      timestamp: "Just now",
    };
    saveRequestsList([newReq, ...requests]);
  }

  return (
    <AppShell title="Guest Portal">
      {/* Premium Digital Room Keycard */}
      <section className="mb-6 rounded-2xl border border-border bg-gradient-to-br from-sidebar to-sidebar-accent p-5 text-white shadow-[var(--shadow-elevated)] relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 h-32 w-32 rounded-full bg-accent/15 blur-xl pointer-events-none" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-widest text-accent bg-accent/20 px-2 py-0.5 rounded-full">
                Active Residency
              </span>
              <span className="text-[10px] font-mono text-white/50">ID: RIV-84950</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight mt-1.5">
              Welcome back, {user?.firstName || "Guest"}
            </h1>
            <p className="text-xs text-white/70 mt-1">
              {user?.facility || "Rivergate Staff Residence"} · Block B · Room 204
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px]">
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold text-success">
                ● On Property
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold text-white/80">
                Check-out: Jul 15, 2026
              </span>
            </div>
          </div>
          
          <div className="flex gap-2 shrink-0 pt-2 sm:pt-0">
            <Button 
              onClick={handleCheckOutRequest}
              className="bg-accent hover:opacity-90 text-accent-foreground font-bold text-xs h-9 cursor-pointer shadow-md"
            >
              <DoorOpen className="h-4 w-4 mr-1.5" />
              Express Check-out
            </Button>
          </div>
        </div>
      </section>

      {/* Services Grid (Quick Action Cards) */}
      <div className="space-y-4 mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Quick Request Services
        </h2>
        <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
          {[
            { id: "kitchen", label: "Kitchen Order", desc: "Order meals & drinks", icon: Utensils, color: "bg-amber-500/10 text-amber-500 hover:border-amber-500/30" },
            { id: "errand", label: "Send Errand", desc: "Request laundry or runs", icon: Car, color: "bg-blue-500/10 text-blue-500 hover:border-blue-500/30" },
            { id: "service", label: "Room Service", desc: "Towels, soap & clean", icon: BellRing, color: "bg-purple-500/10 text-purple-500 hover:border-purple-500/30" },
            { id: "issue", label: "Report Issue", desc: "Fix broken appliances", icon: ClipboardPlus, color: "bg-destructive/10 text-destructive hover:border-destructive/30" },
          ].map((srv) => {
            const Icon = srv.icon;
            return (
              <button
                key={srv.id}
                onClick={() => setActiveSheet(srv.id as any)}
                className={cn(
                  "rounded-2xl border border-border bg-card p-4 text-left shadow-[var(--shadow-card)] cursor-pointer hover:shadow-md transition-all flex flex-col justify-between aspect-square md:aspect-auto md:h-36 group",
                  srv.color
                )}
              >
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-background border border-border group-hover:scale-105 transition-transform duration-300">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="mt-3 md:mt-4">
                  <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors leading-tight">
                    {srv.label}
                  </h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug hidden sm:block">
                    {srv.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Guest Active Timeline & History Logs */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          My Active Requests & Issues
        </h2>

        <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] overflow-hidden divide-y divide-border">
          {requests.map((req) => (
            <article key={req.id} className="p-4 hover:bg-secondary/10 transition-colors flex items-start justify-between gap-3 text-xs">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground text-sm flex items-center gap-1">
                    {req.type === "Kitchen" && <UtensilsCrossed className="h-3.5 w-3.5 text-amber-500" />}
                    {req.type === "Errand" && <Car className="h-3.5 w-3.5 text-blue-500" />}
                    {req.type === "Room Service" && <Sparkles className="h-3.5 w-3.5 text-purple-500" />}
                    {req.type === "Maintenance" && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
                    {req.title}
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground">
                    ({req.id})
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed truncate">{req.details}</p>
                <p className="text-[10px] text-muted-foreground">{req.timestamp}</p>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <Badge variant={req.status === "completed" ? "secondary" : req.status === "in_progress" ? "default" : "outline"}>
                  {req.status === "completed" ? "Resolved" : req.status === "in_progress" ? "In Progress" : "Pending"}
                </Badge>
                {req.taskId && (
                  <span className="text-[9px] font-mono text-muted-foreground">
                    Order Ref: {req.taskId}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 1. Kitchen Order Sheet */}
      <Sheet open={activeSheet === "kitchen"} onOpenChange={(open) => !open && closeSheet()}>
        <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <Utensils className="h-5 w-5 text-amber-500" />
              Kitchen Special Meal Order
            </SheetTitle>
            <SheetDescription className="text-left text-xs text-muted-foreground mt-1">
              Select meal times, request specific dietary restrictions, and add special prep instructions.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleKitchenSubmit} className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Meal Type</Label>
              <Select value={mealType} onValueChange={setMealType}>
                <SelectTrigger className="bg-background w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Breakfast">Breakfast (7:00 AM - 10:00 AM)</SelectItem>
                  <SelectItem value="Lunch">Lunch (12:00 PM - 3:00 PM)</SelectItem>
                  <SelectItem value="Dinner">Dinner (6:00 PM - 9:30 PM)</SelectItem>
                  <SelectItem value="Snacks & Softs">Snacks & Softs</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dietNote">Dietary Restrictions (e.g. Vegetarian, No Dairy)</Label>
              <Input
                id="dietNote"
                placeholder="e.g. Vegetarian / No peanuts"
                value={dietNote}
                onChange={(e) => setDietNote(e.target.value)}
                className="bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="specialInstruct">Order Notes / Kitchen Instructions</Label>
              <Textarea
                id="specialInstruct"
                placeholder="e.g. Extra hot pepper. Delivery requested at Room 204 by 7:30 PM."
                value={specialInstruct}
                onChange={(e) => setSpecialInstruct(e.target.value)}
                className="bg-background min-h-24 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
              <Button type="button" variant="outline" onClick={closeSheet} className="cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="cursor-pointer font-bold shadow-sm">
                Send Kitchen Request
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* 2. Send Errand Sheet */}
      <Sheet open={activeSheet === "errand"} onOpenChange={(open) => !open && closeSheet()}>
        <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <Car className="h-5 w-5 text-blue-500" />
              Request Errand Runner
            </SheetTitle>
            <SheetDescription className="text-left text-xs text-muted-foreground mt-1">
              Need items picked up or delivery errands executed? Detail them here for shift runners.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleErrandSubmit} className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Errand Category</Label>
              <Select value={errandType} onValueChange={setErrandType}>
                <SelectTrigger className="bg-background w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Laundry Collection">Laundry Collection & Dropoff</SelectItem>
                  <SelectItem value="Pharmacy Purchase">Pharmacy / Drug Purchase</SelectItem>
                  <SelectItem value="Groceries & Snacks">Groceries / Market Store Run</SelectItem>
                  <SelectItem value="Courier Dispatch">Courier / Package Pick-up</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="errandDetails">Errand Description & Details</Label>
              <Textarea
                id="errandDetails"
                required
                placeholder="e.g. Pick up my blue laundry bag from Room 204. Iron and fold sheets."
                value={errandDetails}
                onChange={(e) => setErrandDetails(e.target.value)}
                className="bg-background min-h-24 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={errandUrgency} onValueChange={setErrandUrgency}>
                <SelectTrigger className="bg-background w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal Scheduling</SelectItem>
                  <SelectItem value="Urgent">Urgent Execution</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
              <Button type="button" variant="outline" onClick={closeSheet} className="cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="cursor-pointer font-bold shadow-sm">
                Dispatch Runner
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* 3. Room Service Sheet */}
      <Sheet open={activeSheet === "service"} onOpenChange={(open) => !open && closeSheet()}>
        <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <BellRing className="h-5 w-5 text-purple-500" />
              Room Service Request
            </SheetTitle>
            <SheetDescription className="text-left text-xs text-muted-foreground mt-1">
              Select standard amenities or cleanliness tasks required for your residence.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleServiceSubmit} className="space-y-5 py-4">
            <div className="space-y-3">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Select Amenities Needed</Label>
              
              <div className="grid gap-2">
                <label className="flex items-center gap-2 rounded-lg bg-secondary/35 p-3 text-xs font-semibold cursor-pointer">
                  <Checkbox 
                    checked={serviceChecks.towels} 
                    onCheckedChange={(checked) => setServiceChecks(prev => ({ ...prev, towels: !!checked }))}
                  />
                  Fresh Bath Towels & Bed Sheets
                </label>
                <label className="flex items-center gap-2 rounded-lg bg-secondary/35 p-3 text-xs font-semibold cursor-pointer">
                  <Checkbox 
                    checked={serviceChecks.water} 
                    onCheckedChange={(checked) => setServiceChecks(prev => ({ ...prev, water: !!checked }))}
                  />
                  Bottled Water Restocking
                </label>
                <label className="flex items-center gap-2 rounded-lg bg-secondary/35 p-3 text-xs font-semibold cursor-pointer">
                  <Checkbox 
                    checked={serviceChecks.cleaning} 
                    onCheckedChange={(checked) => setServiceChecks(prev => ({ ...prev, cleaning: !!checked }))}
                  />
                  Full Room Sweeping & Cleaning
                </label>
                <label className="flex items-center gap-2 rounded-lg bg-secondary/35 p-3 text-xs font-semibold cursor-pointer">
                  <Checkbox 
                    checked={serviceChecks.soaps} 
                    onCheckedChange={(checked) => setServiceChecks(prev => ({ ...prev, soaps: !!checked }))}
                  />
                  Toiletries Refill (Soaps, Shampoos)
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="serviceNote">Additional Notes / Preferred Time</Label>
              <Input
                id="serviceNote"
                placeholder="e.g. Please deliver in the afternoon after 2 PM."
                value={serviceNote}
                onChange={(e) => setServiceNote(e.target.value)}
                className="bg-background"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
              <Button type="button" variant="outline" onClick={closeSheet} className="cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="cursor-pointer font-bold shadow-sm">
                Submit Request
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* 4. Report Maintenance Issue Sheet (Real Work Order) */}
      <Sheet open={activeSheet === "issue"} onOpenChange={(open) => !open && closeSheet()}>
        <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <ClipboardPlus className="h-5 w-5 text-destructive" />
              Report Maintenance Issue
            </SheetTitle>
            <SheetDescription className="text-left text-xs text-muted-foreground mt-1">
              Spotted a broken fixture or appliance failure? File details below to raise a work order for our facility technicians.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleIssueSubmit} className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Issue Category</Label>
              <Select value={issueCategory} onValueChange={setIssueCategory}>
                <SelectTrigger className="bg-background w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Plumbing">Plumbing (Leaking pipes, low water pressure)</SelectItem>
                  <SelectItem value="Electrical">Electrical (Broken sockets, bulb replacements)</SelectItem>
                  <SelectItem value="HVAC / Cooling">HVAC / Cooling (AC not cooling, loud fans)</SelectItem>
                  <SelectItem value="Furniture & Locks">Furniture & Locks (Door lock loose, wardrobe hinge)</SelectItem>
                  <SelectItem value="General Housekeeping">General Housekeeping (Spill cleaning, trash overflow)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="issueTitle">Brief Summary of Issue</Label>
              <Input
                id="issueTitle"
                required
                placeholder="e.g. AC unit is dripping water inside the room"
                value={issueTitle}
                onChange={(e) => setIssueTitle(e.target.value)}
                className="bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="issueDetails">Full Details / Description</Label>
              <Textarea
                id="issueDetails"
                required
                placeholder="Describe what's wrong. E.g. The AC turns on and cools, but water started leaking from the bottom-left corner of the indoor unit onto the desk..."
                value={issueDetails}
                onChange={(e) => setIssueDetails(e.target.value)}
                className="bg-background min-h-24 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Urgency / Priority</Label>
              <Select value={issuePriority} onValueChange={(val) => setIssuePriority(val as any)}>
                <SelectTrigger className="bg-background w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (General Scheduling)</SelectItem>
                  <SelectItem value="medium">Medium (Within 24 Hours)</SelectItem>
                  <SelectItem value="high">High (Immediate Resolution Needed)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
              <Button type="button" variant="outline" onClick={closeSheet} className="cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="cursor-pointer font-bold shadow-sm bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Raise Work Order Ticket
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </AppShell>
  );
}
