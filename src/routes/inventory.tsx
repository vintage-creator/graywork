import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Boxes, Plus, X, Tag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { inventoryItems, type InventoryItem } from "@/lib/mock-data";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory · Graywork" },
      { name: "description", content: "Grouped inventory assignments, spare stock and history." },
    ],
  }),
  component: InventoryPage,
});

const groups = ["Housekeeping", "Technical", "Operations"] as const;

function InventoryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<InventoryItem[]>(inventoryItems);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New inventory item form inputs
  const [name, setName] = useState("");
  const [group, setGroup] = useState<typeof groups[number]>("Housekeeping");
  const [location, setLocation] = useState("Spare Stock");
  const [status, setStatus] = useState<InventoryItem["status"]>("spare");
  const [history, setHistory] = useState("Initial register");

  function updateStatus(itemId: string, status: InventoryItem["status"]) {
    setItems((current) => current.map((item) => (item.id === itemId ? { ...item, status } : item)));
    toast.success("Inventory status updated.", {
      action: {
        label: "View Dashboard",
        onClick: () => navigate({ to: "/" }),
      },
    });
  }

  function handleAddInventory(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !history.trim()) {
      toast.error("Please fill in all inventory details.");
      return;
    }

    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      name,
      group,
      location,
      status,
      history: `${new Date().toLocaleDateString()} - ${history}`
    };

    setItems([...items, newItem]);
    toast.success("Inventory item registered!", {
      description: `${name} has been added to ${group}.`
    });

    // Clear inputs and close modal
    setName("");
    setGroup("Housekeeping");
    setLocation("Spare Stock");
    setStatus("spare");
    setHistory("Initial register");
    setShowAddModal(false);
  }

  return (
    <AppShell title="Inventory">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Inventory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Assigned room inventory, spare stock, missing items and inventory history.
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="cursor-pointer font-bold shadow-sm">
          <Plus className="h-4 w-4 mr-1" />
          Add new inventory
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {groups.map((grp) => (
          <section
            key={grp}
            className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{grp}</h2>
              <Boxes className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-3">
              {items
                .filter((item) => item.group === grp)
                .map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-border bg-background p-3 hover:border-accent/30 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.location}</p>
                      </div>
                      <Badge variant={item.status === "missing" ? "destructive" : "secondary"}>
                        {item.status}
                      </Badge>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground leading-relaxed bg-muted/40 p-2 rounded-lg">
                      {item.history}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(item.id, "assigned")}
                      >
                        Assigned
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(item.id, "spare")}
                      >
                        Spare
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => updateStatus(item.id, "missing")}
                      >
                        Missing
                      </Button>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>

      {/* Simulated Add Inventory Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-elevated)] space-y-4 animate-scale-up mx-4">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
                <Tag className="h-5 w-5 text-accent animate-pulse" />
                Register New Inventory
              </h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddInventory} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="item-name">Item Name</Label>
                <Input
                  id="item-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Linen Bed Sheets / Wi-Fi Router / Kettle"
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category Group</Label>
                <Select value={group} onValueChange={(val) => setGroup(val as typeof groups[number])}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="item-location">Location assignment</Label>
                <Input
                  id="item-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Room 102 / Spare Stock"
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Initial Status</Label>
                <Select value={status} onValueChange={(val) => setStatus(val as InventoryItem["status"])}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="assigned">Assigned (Active in-room)</SelectItem>
                    <SelectItem value="spare">Spare (Storage reserve)</SelectItem>
                    <SelectItem value="missing">Missing (Unaccounted / Needs order)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="item-history">History note / Description</Label>
                <Input
                  id="item-history"
                  value={history}
                  onChange={(e) => setHistory(e.target.value)}
                  placeholder="e.g. Registered new spare batch from supplier"
                  className="bg-background"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowAddModal(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="cursor-pointer font-bold shadow-[var(--shadow-card)]"
                >
                  Register Inventory
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
