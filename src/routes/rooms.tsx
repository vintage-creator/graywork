import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BedDouble, ClipboardList, Utensils } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { rooms, type Room, getRooms, saveRooms } from "@/lib/mock-data";

export const Route = createFileRoute("/rooms")({
  head: () => ({
    meta: [
      { title: "Rooms · Graywork" },
      { name: "description", content: "Room occupancy, visitors, services and inspections." },
    ],
  }),
  component: RoomsPage,
});

function RoomsPage() {
  const navigate = useNavigate();
  const [roomList, setRoomList] = useState<Room[]>(rooms);
  const [filter, setFilter] = useState<"all" | "occupied" | "vacant">("all");

  // Sync rooms on storage changes
  useEffect(() => {
    const handleSync = () => setRoomList(getRooms());
    window.addEventListener("storage", handleSync);
    return () => window.removeEventListener("storage", handleSync);
  }, []);

  const filteredRooms = roomList.filter((room) =>
    filter === "all" ? true : room.status === filter,
  );

  function toggleRoom(roomId: string) {
    const updated = roomList.map((room) =>
      room.id === roomId
        ? {
            ...room,
            status: (room.status === "occupied" ? "vacant" : "occupied") as "occupied" | "vacant",
            occupant: room.status === "occupied" ? undefined : room.occupant || "Walk-in guest",
          }
        : room,
    );
    setRoomList(updated);
    saveRooms(updated);
    toast.success("Room status updated.", {
      action: {
        label: "View Dashboard",
        onClick: () => navigate({ to: "/" }),
      },
    });
  }

  function markInspected(roomId: string) {
    const updated = roomList.map((room) =>
      room.id === roomId
        ? {
            ...room,
            lastInspection: new Date().toLocaleString([], {
              dateStyle: "medium",
              timeStyle: "short",
            }),
          }
        : room,
    );
    setRoomList(updated);
    saveRooms(updated);
    toast.success("Inspection timestamp updated.", {
      action: {
        label: "View Dashboard",
        onClick: () => navigate({ to: "/" }),
      },
    });
  }

  return (
    <AppShell title="Rooms">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Rooms</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Occupancy, guests, visitors, work orders, room service, errands and inspections.
          </p>
        </div>
        <div className="flex gap-2">
          {(["all", "occupied", "vacant"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium capitalize",
                filter === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {filteredRooms.map((room) => (
          <article
            key={room.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-secondary">
                  <BedDouble className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold">{room.label}</h2>
                  <p className="text-xs text-muted-foreground">
                    {room.occupant || "No current occupant"}
                  </p>
                </div>
              </div>
              <Badge variant={room.status === "occupied" ? "default" : "secondary"}>
                {room.status}
              </Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Visitors</dt>
                <dd className="font-semibold">
                  {room.visitorCount} · {room.lastVisit || "No visits today"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last inspection</dt>
                <dd className="font-semibold">{room.lastInspection}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Departure</dt>
                <dd className="font-semibold">{room.visitorDeparture || "Open / none"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Room needs</dt>
                <dd className="font-semibold">{room.roomService || room.errands || "Clear"}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {room.workOrder && (
                <Link
                  to="/work-orders"
                  className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 font-medium"
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  {room.workOrder}
                </Link>
              )}
              {room.kitchenOrder && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 font-medium">
                  <Utensils className="h-3.5 w-3.5" />
                  {room.kitchenOrder}
                </span>
              )}
            </div>
            <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
              <Button variant="outline" onClick={() => toggleRoom(room.id)}>
                Mark {room.status === "occupied" ? "vacant" : "occupied"}
              </Button>
              <Button variant="secondary" onClick={() => markInspected(room.id)}>
                Mark inspected
              </Button>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
