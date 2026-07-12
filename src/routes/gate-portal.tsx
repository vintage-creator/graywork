import { createFileRoute } from "@tanstack/react-router";
import { QrCode, Scan, X, ShieldCheck, Camera, Loader2, Check, ArrowRight, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { visitors, type Visitor } from "@/lib/mock-data";

export const Route = createFileRoute("/gate-portal")({
  head: () => ({
    meta: [
      { title: "Gate Portal · Graywork" },
      { name: "description", content: "Security Gate barcode check-in and visitor logging dashboard." },
    ],
  }),
  component: GatePortalPage,
});

function GatePortalPage() {
  const { user } = useAuth();
  
  // Retrieve visitors from shared local storage
  const [visitorList, setVisitorList] = useState<Visitor[]>(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("graywork_visitors");
      if (data) return JSON.parse(data);
    }
    return visitors;
  });

  // Scanner state management
  const [scanMode, setScanMode] = useState<"camera" | "manual">("camera");
  const [scanState, setScanState] = useState<"idle" | "scanning" | "success">("idle");
  const [scannedData, setScannedData] = useState<Visitor | null>(null);

  // Manual form inputs
  const [name, setName] = useState("");
  const [visiting, setVisiting] = useState("");
  const [room, setRoom] = useState("");
  const [purpose, setPurpose] = useState("Leisure visit");

  function saveVisitorList(newList: Visitor[]) {
    setVisitorList(newList);
    localStorage.setItem("graywork_visitors", JSON.stringify(newList));
    // Dispatch storage event to sync other tabs (e.g. Manager's Visitors page)
    window.dispatchEvent(new Event("storage"));
  }

  function markExit(visitorId: string) {
    const updated = visitorList.map((v) =>
      v.id === visitorId
        ? {
            ...v,
            exit: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
          }
        : v,
    );
    saveVisitorList(updated);
    toast.success("Visitor exit recorded.");
  }

  // Simulate scanning code
  function simulateBarcodeScan(type: "guest" | "contractor") {
    if (scanState === "scanning") return;
    
    setScanState("scanning");
    setScannedData(null);

    // Simulate 1.2s camera search & decode time
    setTimeout(() => {
      let decoded: Visitor;

      if (type === "guest") {
        decoded = {
          id: `v-${Date.now()}`,
          name: "Chinedu Okafor",
          visiting: "Emeka Nwosu",
          room: "Block A · Room 104",
          purpose: "Guest pass barcode scan",
          checkIn: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
          gateCode: "G-84950",
        };
      } else {
        decoded = {
          id: `v-${Date.now()}`,
          name: "Olumide Bakare (Technician)",
          visiting: "Maintenance order #1042",
          room: "Block B · Room 204",
          purpose: "Contractor badge scan",
          checkIn: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
          gateCode: "C-1042",
        };
      }

      setScannedData(decoded);
      setScanState("success");
      toast.info("Barcode detected! Decoding...");
    }, 1200);
  }

  // Approves the simulated scan to register visitor
  function approveScannedEntry() {
    if (!scannedData) return;

    saveVisitorList([scannedData, ...visitorList]);
    toast.success("Gate check-in recorded successfully!", {
      description: `${scannedData.name} has registered entry.`
    });

    closeAndResetScanner();
  }

  // Handles manual registration submit
  function handleRegisterManualVisitor(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !visiting.trim() || !room.trim() || !purpose.trim()) {
      toast.error("Please fill in all details for gate registration.");
      return;
    }

    const newRec: Visitor = {
      id: `v-${Date.now()}`,
      name,
      visiting,
      room,
      purpose,
      checkIn: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
      gateCode: "MANUAL",
    };

    saveVisitorList([newRec, ...visitorList]);
    toast.success("Manual gate check-in recorded!", {
      description: `${name} has registered entry.`
    });
    
    closeAndResetScanner();
  }

  function closeAndResetScanner() {
    setName("");
    setVisiting("");
    setRoom("");
    setPurpose("Leisure visit");
    setScanState("idle");
    setScannedData(null);
    setScanMode("camera");
  }

  return (
    <AppShell title="Gate Portal">
      {/* Gate Active Keycard Header */}
      <section className="mb-6 rounded-2xl border border-border bg-gradient-to-br from-sidebar to-sidebar-accent p-5 text-white shadow-[var(--shadow-elevated)] relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 h-32 w-32 rounded-full bg-success/15 blur-xl pointer-events-none" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-widest text-accent bg-accent/20 px-2.5 py-0.5 rounded-full">
                Checkpoint Gate 1
              </span>
              <span className="text-[10px] font-mono text-white/50">Online & Secured</span>
            </div>
            <h1 className="text-2xl font-bold mt-2">Welcome, {user?.firstName || "Officer"}</h1>
            <p className="text-xs text-white/70 mt-1">
              {user?.facility || "Rivergate Staff Residence"} · Security Access Control
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 p-3 self-start sm:self-center">
            <Shield className="h-4 w-4 text-accent animate-pulse" />
            <span className="text-xs font-semibold">Active Duty Session</span>
          </div>
        </div>
      </section>

      {/* Main Grid: Viewfinder on Left, Check-in logs on Right */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        
        {/* Left Side: Live Viewfinder / Scanner Console */}
        <section className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Scan className="h-4 w-4 text-accent animate-pulse" />
              {scanMode === "camera" ? "Scanner Camera" : "Manual Register"}
            </h2>
            <button
              onClick={() => setScanMode(scanMode === "camera" ? "manual" : "camera")}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {scanMode === "camera" ? "Use Keyboard Form" : "Open Camera Scanner"}
            </button>
          </div>

          {scanMode === "camera" ? (
            <div className="space-y-4">
              {/* 1. Camera Viewfinder */}
              <div className="relative w-full aspect-video rounded-xl border border-border bg-black overflow-hidden flex flex-col items-center justify-center text-center">
                
                {/* Simulated Barcode Card in Camera Background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 select-none z-0">
                  <div className="w-52 bg-white border border-gray-400 rounded-lg p-3 flex flex-col items-center justify-center shadow-md">
                    <span className="text-[6.5px] text-gray-500 font-extrabold tracking-widest uppercase mb-1">GUEST INVITE PASS</span>
                    <div className="h-9 w-44 flex items-end gap-[1.5px] bg-white border-y border-gray-200 py-1 overflow-hidden">
                      {[2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 3, 4, 1, 2, 1, 3, 2].map((width, idx) => (
                        <div 
                          key={idx} 
                          className="bg-black h-full shrink-0" 
                          style={{ width: `${width}px` }} 
                        />
                      ))}
                    </div>
                    <span className="text-[6px] text-gray-700 font-mono tracking-wider mt-1">*RIV-84950-CHECKIN*</span>
                  </div>
                </div>

                {/* Focus grid corners */}
                <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-white/60 z-10" />
                <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-white/60 z-10" />
                <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-white/60 z-10" />
                <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-white/60 z-10" />

                {scanState === "idle" && (
                  <div className="space-y-2 p-4 text-white/90 bg-black/60 absolute inset-0 flex flex-col items-center justify-center z-10">
                    <Camera className="h-8 w-8 mx-auto text-white/70 animate-pulse" />
                    <p className="text-xs font-semibold">Ready to scan visitor passes...</p>
                    <p className="text-[10px] text-white/50">Select a demo pass below to scan.</p>
                  </div>
                )}

                {scanState === "scanning" && (
                  <div className="space-y-2 text-accent bg-black/40 absolute inset-0 flex flex-col items-center justify-center z-10">
                    <div className="absolute left-0 right-0 h-[2px] bg-accent shadow-[0_0_8px_rgba(251,191,36,0.8)] top-0 animate-[scan-laser_1.5s_infinite]" />
                    <Loader2 className="h-8 w-8 mx-auto animate-spin" />
                    <p className="text-xs font-bold animate-pulse text-white">Scanning QR Code/Barcode...</p>
                  </div>
                )}

                {scanState === "success" && scannedData && (
                  <div className="absolute inset-0 bg-success/20 border-2 border-success flex flex-col items-center justify-center text-center p-4 animate-fade-in z-20 backdrop-blur-[1px]">
                    <div className="h-10 w-10 rounded-full bg-success/35 flex items-center justify-center text-success-foreground mb-2 scale-110 animate-bounce">
                      <Check className="h-5 w-5 text-white" />
                    </div>
                    <p className="text-xs font-extrabold text-white tracking-wide uppercase bg-success px-2 py-0.5 rounded-full">Decode Success</p>
                    <p className="text-sm font-bold text-white mt-2 leading-tight">{scannedData.name}</p>
                    <p className="text-[10px] text-white/80 mt-0.5">{scannedData.room} · {scannedData.purpose}</p>
                  </div>
                )}
              </div>

              {/* Simulation triggers & Actions */}
              {scanState !== "success" ? (
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Demo credential options:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => simulateBarcodeScan("guest")}
                      disabled={scanState === "scanning"}
                      className="py-2.5 px-2 bg-secondary/60 hover:bg-secondary border border-border hover:border-accent/40 rounded-xl text-xs font-semibold text-foreground transition-all flex flex-col items-center gap-1 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                      <QrCode className="h-4 w-4 text-accent" />
                      Scan Guest Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => simulateBarcodeScan("contractor")}
                      disabled={scanState === "scanning"}
                      className="py-2.5 px-2 bg-secondary/60 hover:bg-secondary border border-border hover:border-accent/40 rounded-xl text-xs font-semibold text-foreground transition-all flex flex-col items-center gap-1 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                      <Scan className="h-4 w-4 text-accent" />
                      Scan Tech Badge
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-1">
                  <Button 
                    onClick={approveScannedEntry}
                    className="w-full font-bold cursor-pointer bg-success text-success-foreground hover:bg-success/90"
                  >
                    Approve Entry & Open Gate
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setScanState("idle")}
                    className="w-full cursor-pointer"
                  >
                    Scan Another Barcode
                  </Button>
                </div>
              )}
            </div>
          ) : (
            /* Manual Register form */
            <form onSubmit={handleRegisterManualVisitor} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="visitor-name">Visitor's Full Name</Label>
                <Input
                  id="visitor-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="visiting-host">Visiting host (Guest/Staff)</Label>
                <Input
                  id="visiting-host"
                  value={visiting}
                  onChange={(e) => setVisiting(e.target.value)}
                  placeholder="e.g. Emeka Nwosu"
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="visitor-room">Room/Office Location</Label>
                <Input
                  id="visitor-room"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="e.g. Suite 104"
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="visitor-purpose">Purpose of Visit</Label>
                <Input
                  id="visitor-purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g. Business discussion / Maintenance"
                  className="bg-background"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setScanMode("camera")}
                  className="flex-1 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="flex-1 cursor-pointer font-bold shadow-sm"
                >
                  Register Entry
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Right Side: Security gate visitor logs today */}
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Today's Checkpoint Log
          </h2>

          <div className="space-y-3">
            {visitorList.map((visitor) => (
              <article
                key={visitor.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground text-sm truncate">{visitor.name}</p>
                    <Badge variant={visitor.exit ? "secondary" : "default"}>
                      {visitor.exit ? "exited" : "on property"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Visiting {visitor.visiting} · Room: {visitor.room} · Purpose: {visitor.purpose}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground pt-1">
                    <span>In: {visitor.checkIn}</span>
                    {visitor.exit && <span>· Out: {visitor.exit}</span>}
                  </div>
                </div>

                {!visitor.exit && (
                  <Button 
                    size="sm" 
                    variant="secondary" 
                    onClick={() => markExit(visitor.id)}
                    className="cursor-pointer shrink-0 font-semibold"
                  >
                    Mark Exit Scan
                  </Button>
                )}
              </article>
            ))}
            {visitorList.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No gate check-in scans recorded today.
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
