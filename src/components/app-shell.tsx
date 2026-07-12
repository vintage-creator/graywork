import { Link, useRouterState, type LinkProps, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ClipboardList,
  PlusSquare,
  Bell,
  Headset,
  Search,
  Menu,
  UserPlus,
  LogOut,
  Users,
  BedDouble,
  Utensils,
  ShieldCheck,
  ClipboardCheck,
  Wrench,
  Boxes,
  BellRing,
  ClipboardPlus,
  Scan,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { GrayworkLogo } from "./graywork-logo";
import { useAuth } from "@/hooks/use-auth";
import { alerts } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

type NavItem = {
  label: string;
  to: LinkProps["to"];
  search?: Record<string, string>;
  icon: React.ComponentType<{ className?: string }>;
  roleConstraint?: ("Facility Manager" | "Worker" | "Guest" | "Security")[];
};

const NAV: NavItem[] = [
  { label: "Overview", to: "/", icon: LayoutDashboard, roleConstraint: ["Facility Manager", "Worker"] },
  {
    label: "Gate Control",
    to: "/gate-portal",
    icon: Scan,
    roleConstraint: ["Security"],
  },
  {
    label: "Guest Portal",
    to: "/guest-dashboard",
    icon: Utensils,
    roleConstraint: ["Guest"],
  },
  {
    label: "Room Service",
    to: "/guest-dashboard",
    search: { action: "service" },
    icon: BellRing,
    roleConstraint: ["Guest"],
  },
  {
    label: "Report Issue",
    to: "/guest-dashboard",
    search: { action: "issue" },
    icon: ClipboardPlus,
    roleConstraint: ["Guest"],
  },
  { label: "Work Orders", to: "/work-orders", icon: ClipboardList, roleConstraint: ["Facility Manager", "Worker"] },
  {
    label: "Personnel",
    to: "/personnel",
    icon: Users,
    roleConstraint: ["Facility Manager"],
  },
  {
    label: "Rooms",
    to: "/rooms",
    icon: BedDouble,
    roleConstraint: ["Facility Manager"],
  },
  {
    label: "Guests",
    to: "/guests",
    icon: UserPlus,
    roleConstraint: ["Facility Manager"],
  },
  {
    label: "Visitors",
    to: "/visitors",
    icon: ShieldCheck,
    roleConstraint: ["Facility Manager"],
  },
  {
    label: "Housekeeping",
    to: "/housekeeping",
    icon: ClipboardCheck,
    roleConstraint: ["Facility Manager"],
  },
  {
    label: "Maintenance",
    to: "/maintenance",
    icon: Wrench,
    roleConstraint: ["Facility Manager"],
  },
  {
    label: "Inventory",
    to: "/inventory",
    icon: Boxes,
    roleConstraint: ["Facility Manager"],
  },
  { label: "Alerts", to: "/alerts", icon: Bell, roleConstraint: ["Facility Manager", "Worker"] },
  { label: "Support", to: "/support", icon: Headset },
];

function useActivePath() {
  const state = useRouterState();
  return state.location.pathname;
}

function NavRow({
  item,
  active,
  onClick,
  badge,
}: {
  item: NavItem;
  active: boolean;
  onClick?: () => void;
  badge?: number;
}) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      search={item.search as any}
      onClick={onClick}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />
      <span className="truncate">{item.label}</span>
      {badge ? (
        <span className="ml-auto rounded-full bg-sidebar-primary px-2 py-0.5 text-[10px] font-bold text-sidebar-primary-foreground">
          {badge}
        </span>
      ) : null}
      {active && !badge && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-primary" />}
    </Link>
  );
}

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  const path = useActivePath();
  const { user, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const role = user?.role || "Facility Manager";
  const state = useRouterState();
  const actionParam = (state.location.search as any)?.action;
  const activeNav = NAV.filter((item) => !item.roleConstraint || item.roleConstraint.includes(role));
  const criticalAlerts = alerts.filter((a) => a.severity !== "info").length;

  return (
    <aside className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-5 pt-6 pb-5">
        <Link to="/">
          <GrayworkLogo tone="light" />
        </Link>
      </div>

      <div className="px-3">
        <div className="rounded-xl bg-sidebar-accent/60 p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
              {user?.avatarInitials || "AO"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-sidebar-foreground">
                {user ? `${user.firstName} ${user.lastName}` : "Amaka Okoye"}
              </p>
              <p className="truncate text-xs text-sidebar-foreground/60">{role}</p>
            </div>
          </div>
          {isLoggedIn && (
            <div className="mt-3 flex gap-2 border-t border-sidebar-border/40 pt-2.5">
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/" });
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-2 py-1.5 text-[10.5px] font-medium transition-colors hover:bg-sidebar-accent/80"
                title="Log Out"
              >
                <LogOut className="h-3 w-3" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
          Workspace
        </p>
        {activeNav.map((item) => (
          <NavRow
            key={item.label}
            item={item}
            active={path === item.to && (item.search ? actionParam === item.search.action : !actionParam)}
            onClick={onNavigate}
            badge={item.to === "/alerts" ? criticalAlerts : undefined}
          />
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-5 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
          Support
        </p>
        <a
          href="mailto:Info@graydawn.net"
          className="mt-1 block truncate text-xs text-sidebar-foreground/80 hover:text-sidebar-foreground"
        >
          Info@graydawn.net
        </a>
        <a
          href="tel:+2349077323249"
          className="block text-xs text-sidebar-foreground/80 hover:text-sidebar-foreground"
        >
          +234 907 732 3249
        </a>
      </div>
    </aside>
  );
}

function BottomNav() {
  const path = useActivePath();
  const { user } = useAuth();
  const role = user?.role || "Facility Manager";
  const state = useRouterState();
  const actionParam = (state.location.search as any)?.action;

  // Keep bottom navigation spacious (filter down to core shortcuts)
  const activeNav = NAV.filter(
    (item) =>
      (!item.roleConstraint || item.roleConstraint.includes(role)) &&
      (item.label === "Overview" ||
        item.label === "Guest Portal" ||
        item.label === "Room Service" ||
        item.label === "Report Issue" ||
        item.label === "Work Orders" ||
        item.label === "Alerts" ||
        item.label === "Support"),
  );

  const criticalAlerts = alerts.filter((a) => a.severity !== "info").length;
  const gridColsClass = activeNav.length === 5 ? "grid-cols-5" : "grid-cols-4";

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className={cn("grid", gridColsClass)}>
        {activeNav.map((item) => {
          const Icon = item.icon;
          const active = path === item.to && (item.search ? actionParam === item.search.action : !actionParam);
          return (
            <li key={item.label} className="flex justify-center">
              <Link
                to={item.to}
                search={item.search as any}
                className={cn(
                  "flex w-full flex-col items-center gap-1 py-2 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {active ? (
                  <span
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-full shadow-md -mt-4 transition-all duration-300",
                      "bg-gradient-to-br from-accent to-[oklch(0.72_0.17_55)] text-accent-foreground scale-105",
                    )}
                  >
                    <div className="relative">
                      <Icon className="h-5 w-5 stroke-[2.4]" />
                      {item.to === "/alerts" && criticalAlerts > 0 && (
                        <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[8px] font-bold text-destructive-foreground">
                          {criticalAlerts}
                        </span>
                      )}
                    </div>
                  </span>
                ) : (
                  <div className="relative py-1">
                    <Icon className="h-5 w-5" />
                    {item.to === "/alerts" && criticalAlerts > 0 && (
                      <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[8px] font-bold text-destructive-foreground">
                        {criticalAlerts}
                      </span>
                    )}
                  </div>
                )}
                <span className="truncate">{item.label.split(" ")[0]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children, title }: { children: ReactNode; title?: string }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen w-full bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-72">
        <SidebarInner />
      </div>

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:px-8">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden -ml-1"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-0 bg-sidebar p-0 text-sidebar-foreground"
            >
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SheetDescription className="sr-only">Main app navigation</SheetDescription>
              <SidebarInner onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-2 lg:hidden">
            <Link to="/">
              <GrayworkLogo showWordmark />
            </Link>
          </div>

          {title && (
            <h1 className="hidden text-lg font-semibold tracking-tight lg:block">{title}</h1>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button
              className="hidden h-9 items-center gap-2 rounded-full border border-border bg-card px-3 text-xs text-muted-foreground lg:flex"
              aria-label="Search"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search rooms, orders, guests…</span>
              <kbd className="ml-6 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono">⌘K</kbd>
            </button>
            <Link
              to="/alerts"
              className="hidden lg:grid relative h-9 w-9 place-items-center rounded-full border border-border bg-card"
              aria-label="Alerts"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                {alerts.filter((a) => a.severity !== "info").length}
              </span>
            </Link>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {user?.avatarInitials || "AO"}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-4 lg:px-8 lg:pt-6 lg:pb-10">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
