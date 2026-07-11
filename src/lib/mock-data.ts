export const currentUser = {
  firstName: "Amaka",
  lastName: "Okoye",
  role: "Facility Manager",
  facility: "Rivergate Staff Residence",
  avatarInitials: "AO",
};

export type Priority = "high" | "medium" | "low";
export type TaskStatus = "active" | "pending" | "overdue" | "completed";

export interface Task {
  id: string;
  title: string;
  location: string;
  priority: Priority;
  status: TaskStatus;
  assignee: string;
  createdAt: string;
  category: "Maintenance" | "Housekeeping" | "Inventory" | "Inspection";
}

export const tasks: Task[] = [
  {
    id: "WO-2041",
    title: "AC leaking in bedroom",
    location: "Block B · Room 204",
    priority: "high",
    status: "overdue",
    assignee: "Ibrahim K.",
    createdAt: "2h ago",
    category: "Maintenance",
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
  },
];

export const stats = {
  active: tasks.filter((t) => t.status === "active").length,
  overdue: tasks.filter((t) => t.status === "overdue").length,
  pending: tasks.filter((t) => t.status === "pending").length,
  completed: tasks.filter((t) => t.status === "completed").length,
};

export interface Alert {
  id: string;
  title: string;
  detail: string;
  severity: "critical" | "warning" | "info";
  time: string;
}

export const alerts: Alert[] = [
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
