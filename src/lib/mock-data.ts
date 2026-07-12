export const currentUser = {
  firstName: "Amaka",
  lastName: "Okoye",
  role: "Facility Manager",
  facility: "Rivergate Staff Residence",
  avatarInitials: "AO",
};

export type Priority = "high" | "medium" | "low";
export type TaskStatus = "active" | "pending" | "overdue" | "completed" | "in_progress";

export interface Task {
  id: string;
  title: string;
  location: string;
  priority: Priority;
  status: TaskStatus;
  assignee: string;
  createdAt: string;
  category: "Maintenance" | "Housekeeping" | "Inventory" | "Inspection";
  details?: string;
  verificationPhoto?: string;
  verificationNotes?: string;
  timerActive?: boolean;
  timerSeconds?: number;
}

export interface Alert {
  id: string;
  title: string;
  detail: string;
  severity: "critical" | "warning" | "info";
  time: string;
}

export interface ReportedIssue {
  id: string;
  title: string;
  description: string;
  location: string;
  reporter: string;
  severity: "critical" | "warning" | "info";
  status: "open" | "investigating" | "resolved";
  createdAt: string;
}

export interface InvitedGuest {
  id: string;
  name: string;
  phone: string;
  email: string;
  room: string;
  checkIn: string;
  checkOut: string;
  status: "invited" | "checked_in" | "checked_out" | "available" | "off_property";
  inviteLink: string;
  visitors?: number;
  lastSeen?: string;
}

export type PersonnelRole = "Technicians" | "Kitchen Staff" | "Security" | "Drivers";
export type PersonnelStatus = "performing_task" | "resumed" | "closed" | "available";

export interface Personnel {
  id: string;
  name: string;
  role: PersonnelRole;
  status: PersonnelStatus;
  currentTask?: string;
  timer?: string;
  phone: string;
}

export interface Room {
  id: string;
  label: string;
  status: "occupied" | "vacant";
  occupant?: string;
  visitorCount: number;
  lastVisit?: string;
  visitorDeparture?: string;
  workOrder?: string;
  roomService?: string;
  errands?: string;
  kitchenOrder?: string;
  lastInspection: string;
}

export interface Visitor {
  id: string;
  name: string;
  visiting: string;
  purpose: string;
  room: string;
  checkIn: string;
  exit?: string;
  gateCode: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  group: "Housekeeping" | "Technical" | "Operations";
  status: "assigned" | "spare" | "missing";
  location: string;
  history: string;
}

export interface HousekeepingItem {
  id: string;
  room: string;
  checklist: string[];
  assignee: string;
  schedule: string;
  status: "scheduled" | "in_progress" | "complete" | "inspection_due";
}

export interface MaintenanceAsset {
  id: string;
  equipment: string;
  schedule: string;
  inspection: string;
  request: string;
  completionDate: string;
  history: string;
  status: "open" | "scheduled" | "completed" | "escalated";
}

const INITIAL_TASKS: Task[] = [
  {
    id: "WO-2041",
    title: "AC leaking in bedroom",
    location: "Block B · Room 204",
    priority: "high",
    status: "overdue",
    assignee: "Ibrahim K.",
    createdAt: "2h ago",
    category: "Maintenance",
    details:
      "AC unit is leaking water heavily from the front panel. Has soaked the carpet below. Possible clogged drain line.",
  },
  {
    id: "WO-2040",
    title: "Refrigerator not cooling",
    location: "Block A · Room 108",
    priority: "high",
    status: "active",
    assignee: "Chinedu O.",
    createdAt: "4h ago",
    category: "Maintenance",
    details:
      "Compressor hums but interior temperature is 18°C. Freezer compartment is starting to defrost.",
  },
  {
    id: "WO-2039",
    title: "Deep clean after check-out",
    location: "Block C · Room 302",
    priority: "medium",
    status: "pending",
    assignee: "Blessing E.",
    createdAt: "Today",
    category: "Housekeeping",
    details:
      "Standard post-occupancy deep clean required. Sanitize bathroom, change linens, restock consumables.",
  },
  {
    id: "WO-2038",
    title: "Replace missing towels (x4)",
    location: "Block A · Room 112",
    priority: "medium",
    status: "active",
    assignee: "Grace N.",
    createdAt: "Yesterday",
    category: "Inventory",
    details: "Guest reported towels missing upon arrival. Deliver 4 clean bath towels.",
  },
  {
    id: "WO-2037",
    title: "Quarterly electrical inspection",
    location: "Block B · Common area",
    priority: "low",
    status: "pending",
    assignee: "Tunde F.",
    createdAt: "2d ago",
    category: "Inspection",
    details:
      "Routine inspection of electrical distribution boards, lighting fixtures and fire alarm panels in Block B.",
  },
  {
    id: "WO-2036",
    title: "Broken wardrobe door",
    location: "Block C · Room 210",
    priority: "low",
    status: "completed",
    assignee: "Ibrahim K.",
    createdAt: "3d ago",
    category: "Maintenance",
    details: "Left-side wardrobe door hinge was sheared off. Needs replacement hinge bracket.",
    verificationNotes:
      "Replaced the bracket and tightened the screws. Door aligns and closes properly now.",
    verificationPhoto:
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&auto=format&fit=crop&q=60",
  },
  {
    id: "WO-2035",
    title: "Restock kitchen cutlery",
    location: "Block A · Kitchen",
    priority: "medium",
    status: "completed",
    assignee: "Grace N.",
    createdAt: "4d ago",
    category: "Inventory",
    details:
      "Common kitchen cutlery set has dwindled due to wear and tear. Restock forks and knives.",
    verificationNotes:
      "Delivered 12 new sets of forks, spoons, and dinner knives to the Block A kitchen supervisor.",
    verificationPhoto:
      "https://images.unsplash.com/photo-1543510473-ac2c35329a28?w=500&auto=format&fit=crop&q=60",
  },
];

const INITIAL_ALERTS: Alert[] = [
  {
    id: "AL-01",
    title: "Overdue: AC leak (Room 204)",
    detail: "Assigned to Ibrahim K. — no update in 6 hours.",
    severity: "critical",
    time: "6h",
  },
  {
    id: "AL-02",
    title: "Guest check-in in 30 min",
    detail: "Room 108 not marked ready by Housekeeping.",
    severity: "warning",
    time: "30m",
  },
  {
    id: "AL-03",
    title: "Inventory low: bath towels",
    detail: "3 remaining in stockroom (below threshold of 12).",
    severity: "warning",
    time: "2h",
  },
  {
    id: "AL-04",
    title: "Inspection completed",
    detail: "Block C fire-safety inspection passed by Tunde F.",
    severity: "info",
    time: "1d",
  },
];

const INITIAL_ISSUES: ReportedIssue[] = [
  {
    id: "ISS-101",
    title: "Water pump making loud grinding noise",
    description:
      "The primary booster pump in the basement is emitting a high-pitched grinding sound. Water pressure seems stable for now, but there's a risk of pump failure.",
    location: "Utility Room · Basement",
    reporter: "Tunde F.",
    severity: "critical",
    status: "investigating",
    createdAt: "Yesterday",
  },
  {
    id: "ISS-102",
    title: "WiFi disconnected in Block B south wing",
    description:
      "Guests in rooms 201-208 have reported they cannot connect to the Wi-Fi. The access point on the ceiling seems to have no power lights.",
    location: "Block B · 2nd Floor Corridor",
    reporter: "Ibrahim K.",
    severity: "warning",
    status: "open",
    createdAt: "3h ago",
  },
];

const INITIAL_GUESTS: InvitedGuest[] = [
  {
    id: "GST-901",
    name: "Emeka Nwosu",
    phone: "+234 803 123 4567",
    email: "emeka.nwosu@gmail.com",
    room: "Block A · Room 104",
    checkIn: "2026-07-12",
    checkOut: "2026-07-19",
    status: "invited",
    inviteLink: "graywork.io/in/riv-e902",
    visitors: 0,
    lastSeen: "Invite pending",
  },
  {
    id: "GST-902",
    name: "Nora Bello",
    phone: "+234 809 245 8871",
    email: "nora.bello@example.com",
    room: "Block B · Room 204",
    checkIn: "2026-07-10",
    checkOut: "2026-07-15",
    status: "available",
    inviteLink: "graywork.io/in/riv-nb24",
    visitors: 2,
    lastSeen: "Room 204 · 8:42 PM",
  },
];

export const personnel: Personnel[] = [
  {
    id: "PER-01",
    name: "Ibrahim K.",
    role: "Technicians",
    status: "performing_task",
    currentTask: "WO-2041 · AC leaking in bedroom",
    timer: "01:24:10",
    phone: "+234 801 200 0101",
  },
  {
    id: "PER-02",
    name: "Blessing E.",
    role: "Kitchen Staff",
    status: "available",
    phone: "+234 801 200 0102",
  },
  {
    id: "PER-03",
    name: "Musa A.",
    role: "Security",
    status: "resumed",
    phone: "+234 801 200 0103",
  },
  {
    id: "PER-04",
    name: "Daniel O.",
    role: "Drivers",
    status: "closed",
    phone: "+234 801 200 0104",
  },
  {
    id: "PER-05",
    name: "Chinedu O.",
    role: "Technicians",
    status: "performing_task",
    currentTask: "WO-2040 · Refrigerator not cooling",
    timer: "00:48:35",
    phone: "+234 801 200 0105",
  },
];

const INITIAL_ROOMS: Room[] = [
  {
    id: "RM-104",
    label: "Block A · Room 104",
    status: "vacant",
    visitorCount: 0,
    workOrder: "Deep clean pending",
    lastInspection: "2026-07-10 09:30",
  },
  {
    id: "RM-108",
    label: "Block A · Room 108",
    status: "occupied",
    occupant: "Nora Bello",
    visitorCount: 1,
    lastVisit: "2026-07-11 18:10",
    visitorDeparture: "2026-07-11 19:02",
    workOrder: "WO-2040",
    roomService: "Fresh towels requested",
    kitchenOrder: "Pepper soup · no onions",
    lastInspection: "2026-07-11 10:05",
  },
  {
    id: "RM-204",
    label: "Block B · Room 204",
    status: "occupied",
    occupant: "Emeka Nwosu",
    visitorCount: 2,
    lastVisit: "2026-07-11 20:14",
    errands: "Pharmacy pickup",
    workOrder: "WO-2041",
    lastInspection: "2026-07-09 15:45",
  },
  {
    id: "RM-302",
    label: "Block C · Room 302",
    status: "vacant",
    visitorCount: 0,
    roomService: "Turn-down checklist open",
    lastInspection: "2026-07-08 12:20",
  },
];

export const visitors: Visitor[] = [
  {
    id: "VIS-01",
    name: "Ada Umeh",
    visiting: "Nora Bello",
    purpose: "Family visit",
    room: "Block A · Room 108",
    checkIn: "2026-07-11 18:10",
    exit: "2026-07-11 19:02",
    gateCode: "GW-RG-108",
  },
  {
    id: "VIS-02",
    name: "Samuel Kalu",
    visiting: "Emeka Nwosu",
    purpose: "Package delivery",
    room: "Block B · Room 204",
    checkIn: "2026-07-11 20:14",
    gateCode: "GW-RG-204",
  },
];

export const inventoryItems: InventoryItem[] = [
  {
    id: "INV-01",
    name: "Bath towels",
    group: "Housekeeping",
    status: "missing",
    location: "Block A · Room 112",
    history: "4 towels flagged missing after arrival audit.",
  },
  {
    id: "INV-02",
    name: "Drain snake kit",
    group: "Technical",
    status: "assigned",
    location: "Ibrahim K.",
    history: "Assigned for WO-2041.",
  },
  {
    id: "INV-03",
    name: "Visitor scanner tablet",
    group: "Operations",
    status: "spare",
    location: "Gatehouse cabinet",
    history: "Battery replaced on 2026-07-08.",
  },
];

export const housekeepingItems: HousekeepingItem[] = [
  {
    id: "HK-01",
    room: "Block C · Room 302",
    checklist: ["Sanitize bathroom", "Change linens", "Restock consumables"],
    assignee: "Blessing E.",
    schedule: "Today · 4:30 PM",
    status: "in_progress",
  },
  {
    id: "HK-02",
    room: "Block A · Room 104",
    checklist: ["Deep clean", "Inventory audit", "Inspection sign-off"],
    assignee: "Grace N.",
    schedule: "Tomorrow · 9:00 AM",
    status: "scheduled",
  },
];

export const maintenanceAssets: MaintenanceAsset[] = [
  {
    id: "EQ-01",
    equipment: "Booster pump",
    schedule: "Weekly runtime check · Mondays",
    inspection: "Next inspection: 2026-07-15",
    request: "Grinding noise in basement pump",
    completionDate: "2026-07-14",
    history: "Bearing replaced 2026-04-21. Seal inspected 2026-06-18.",
    status: "escalated",
  },
  {
    id: "EQ-02",
    equipment: "Block B electrical panels",
    schedule: "Quarterly inspection",
    inspection: "Next inspection: 2026-07-22",
    request: "Routine safety inspection",
    completionDate: "2026-07-22",
    history: "Passed inspection 2026-04-22.",
    status: "scheduled",
  },
];

// Helper to check client side
const isClient = typeof window !== "undefined";

export function getTasks(): Task[] {
  if (!isClient) return INITIAL_TASKS;
  const data = localStorage.getItem("graywork_tasks");
  if (!data) {
    localStorage.setItem("graywork_tasks", JSON.stringify(INITIAL_TASKS));
    return INITIAL_TASKS;
  }
  return JSON.parse(data);
}

export function saveTasks(tasks: Task[]) {
  if (!isClient) return;
  localStorage.setItem("graywork_tasks", JSON.stringify(tasks));
  window.dispatchEvent(new Event("storage"));
}

export function getAlerts(): Alert[] {
  if (!isClient) return INITIAL_ALERTS;
  const data = localStorage.getItem("graywork_alerts");
  if (!data) {
    localStorage.setItem("graywork_alerts", JSON.stringify(INITIAL_ALERTS));
    return INITIAL_ALERTS;
  }
  return JSON.parse(data);
}

export function getIssues(): ReportedIssue[] {
  if (!isClient) return INITIAL_ISSUES;
  const data = localStorage.getItem("graywork_issues");
  if (!data) {
    localStorage.setItem("graywork_issues", JSON.stringify(INITIAL_ISSUES));
    return INITIAL_ISSUES;
  }
  return JSON.parse(data);
}

export function saveIssues(issues: ReportedIssue[]) {
  if (!isClient) return;
  localStorage.setItem("graywork_issues", JSON.stringify(issues));
  window.dispatchEvent(new Event("storage"));
}

export function getGuests(): InvitedGuest[] {
  if (!isClient) return INITIAL_GUESTS;
  const data = localStorage.getItem("graywork_guests");
  if (!data) {
    localStorage.setItem("graywork_guests", JSON.stringify(INITIAL_GUESTS));
    return INITIAL_GUESTS;
  }
  return JSON.parse(data);
}

export function saveGuests(guests: InvitedGuest[]) {
  if (!isClient) return;
  localStorage.setItem("graywork_guests", JSON.stringify(guests));
  window.dispatchEvent(new Event("storage"));
}

// Retro-compatible values for standard imports
export const tasks = isClient ? getTasks() : INITIAL_TASKS;
export const alerts = isClient ? getAlerts() : INITIAL_ALERTS;

export const stats = {
  get active() {
    return getTasks().filter((t) => t.status === "active").length;
  },
  get overdue() {
    return getTasks().filter((t) => t.status === "overdue").length;
  },
  get pending() {
    return getTasks().filter((t) => t.status === "pending").length;
  },
  get completed() {
    return getTasks().filter((t) => t.status === "completed").length;
  },
};

export function priorityRank(p: Priority) {
  return p === "high" ? 0 : p === "medium" ? 1 : 2;
}

export function todayLabel() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function getRooms(): Room[] {
  if (!isClient) return INITIAL_ROOMS;
  const data = localStorage.getItem("graywork_rooms");
  if (!data) {
    localStorage.setItem("graywork_rooms", JSON.stringify(INITIAL_ROOMS));
    return INITIAL_ROOMS;
  }
  return JSON.parse(data);
}

export function saveRooms(updated: Room[]) {
  if (!isClient) return;
  localStorage.setItem("graywork_rooms", JSON.stringify(updated));
  window.dispatchEvent(new Event("storage"));
}

export const rooms = isClient ? getRooms() : INITIAL_ROOMS;
