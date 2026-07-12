import { createFileRoute } from "@tanstack/react-router";
import { QrCode, Scan, X, ShieldCheck, Camera, Loader2, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { visitors, type Visitor } from "@/lib/mock-data";

export const Route = createFileRoute("/visitors")({
  head: () => ({
    meta: [
      { title: "Visitors · Graywork" },
      { name: "description", content: "Gate barcode visitor registration and exit tracking." },
    ],
  }),
  component: VisitorsPage,
});

function VisitorsPage() {
  const [visitorList, setVisitorList] = useState<Visitor[]>(visitors);
  const [showScanModal, setShowScanModal] = useState(false);
  
  // Scanner state management
  const [scanMode, setScanMode] = useState<"camera" | "manual">("camera");
  const [scanState, setScanState] = useState<"idle" | "scanning" | "success">("idle");
  const [scannedData, setScannedData] = useState<Visitor | null>(null);

  // Manual form inputs
  const [name, setName] = useState("");
  const [visiting, setVisiting] = useState("");
  const [room, setRoom] = useState("");
  const [purpose, setPurpose] = useState("Leisure visit");

  function markExit(visitorId: string) {
    setVisitorList((current) =>
      current.map((visitor) =>
        visitor.id === visitorId
          ? {
              ...visitor,
              exit: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
            }
          : visitor,
      ),
    );
    toast.success("Visitor exit recorded.");
  }

  // Simulates scanning a specific barcode credential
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
      
      // Play a subtle scan tick audio check or notify
      toast.info("Barcode detected! Decoding...");
    }, 1200);
  }

  // Approves the simulated scan to register visitor
  function approveScannedEntry() {
    if (!scannedData) return;

    setVisitorList([scannedData, ...visitorList]);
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

    setVisitorList([newRec, ...visitorList]);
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
    setShowScanModal(false);
  }

  return (
    <AppShell title="Visitors">
      {/* Header section with interactive scan trigger */}
      <section 
        onClick={() => setShowScanModal(true)}
        className="mb-5 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] hover:border-accent/40 cursor-pointer transition-all group"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-border bg-background group-hover:scale-105 transition-transform duration-300">
              <QrCode className="h-8 w-8 text-foreground group-hover:text-accent transition-colors" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Gate barcode scanner</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Simulate gate entry scans. Tap anywhere on this card to open the simulated barcode camera view.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="hidden sm:inline-flex shrink-0">
            <Scan className="h-4 w-4 mr-1.5" />
            Open Scanner
          </Button>
        </div>
      </section>

      {/* Visitor register cards list */}
      <div className="space-y-3">
        {visitorList.map((visitor) => (
          <article
            key={visitor.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-foreground">{visitor.name}</p>
                <p className="text-xs text-muted-foreground">
                  Visiting {visitor.visiting} · Location: {visitor.room}
                </p>
              </div>
              <Badge variant={visitor.exit ? "secondary" : "default"}>
                {visitor.exit ? "exited" : "on property"}
              </Badge>
            </div>
            <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
              <span className="text-muted-foreground">Purpose: <strong className="text-foreground">{visitor.purpose}</strong></span>
              <span className="text-muted-foreground">Gate Check-in: <strong className="text-foreground">{visitor.checkIn}</strong></span>
              <span className="text-muted-foreground">Property Exit: <strong className="text-foreground">{visitor.exit || "Pending"}</strong></span>
            </div>
            {!visitor.exit && (
              <div className="mt-4 border-t border-border pt-4">
                <Button size="sm" variant="secondary" onClick={() => markExit(visitor.id)}>
                  Mark property exit
                </Button>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Barcode Scanner Viewfinder & Registration Modal */}
      {showScanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-elevated)] space-y-4 animate-scale-up mx-4">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
                <Scan className="h-5 w-5 text-accent animate-pulse" />
                {scanMode === "camera" ? "Simulated Barcode Scanner" : "Manual Gate Entry"}
              </h2>
              <button 
                onClick={closeAndResetScanner}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {scanMode === "camera" ? (
              <div className="space-y-4 pt-1">
                {/* Operational helper card */}
                <div className="rounded-xl bg-secondary/50 border border-border p-3 text-[10.5px] text-muted-foreground leading-relaxed space-y-1">
                  <span className="font-bold text-foreground block text-[11px] tracking-wide uppercase">Gate Operator Protocol</span>
                  <p>
                    <strong>Who scans:</strong> The security gate officer on duty.
                  </p>
                  <p>
                    <strong>Purpose:</strong> To verify mobile invite passes (guests) or contractor badges, confirm correct room locations, and log gate entry timestamps before unlocking the gate.
                  </p>
                </div>

                {/* 1. Camera Viewfinder Box */}
                <div className="relative w-full aspect-video rounded-xl border border-border bg-black overflow-hidden flex flex-col items-center justify-center text-center">
                  
                  {/* Simulated Barcode Card in Camera Background */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 select-none z-0">
                    <div className="w-52 bg-white border border-gray-400 rounded-lg p-3 flex flex-col items-center justify-center shadow-md">
                      <span className="text-[6.5px] text-gray-500 font-extrabold tracking-widest uppercase mb-1">GUEST INVITE PASS</span>
                      {/* Barcode lines */}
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
                      <p className="text-xs font-semibold">Simulated Camera Feed Active</p>
                      <p className="text-[10px] text-white/50">Select a credentials card below to simulate scanning.</p>
                    </div>
                  )}

                  {scanState === "scanning" && (
                    <div className="space-y-2 text-accent bg-black/40 absolute inset-0 flex flex-col items-center justify-center z-10">
                      {/* Scanning laser line */}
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

                {/* 2. Simulation triggers & Actions */}
                {scanState !== "success" ? (
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Demo scanning credentials:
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

                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setScanMode("manual")}
                        className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Keyboard Manual Entry
                      </button>
                      <Button variant="outline" size="sm" onClick={closeAndResetScanner} className="cursor-pointer">
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 pt-3 border-t border-border">
                    <Button 
                      onClick={approveScannedEntry}
                      className="w-full font-bold cursor-pointer"
                    >
                      Approve & Register Entry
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
              /* Manual Entry Form */
              <form onSubmit={handleRegisterManualVisitor} className="space-y-4 pt-2">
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

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-border mt-6">
                  <button
                    type="button"
                    onClick={() => setScanMode("camera")}
                    className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Back to Camera Scanner
                  </button>
                  <div className="flex gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={closeAndResetScanner}
                      className="cursor-pointer"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="cursor-pointer font-bold shadow-sm"
                    >
                      Register Entry
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
