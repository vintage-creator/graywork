import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MapPin, UserPlus, X, Calendar, Mail, Phone, Copy, Send, CheckCircle2 } from "lucide-react";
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { getGuests, saveGuests, type InvitedGuest } from "@/lib/mock-data";

export const Route = createFileRoute("/guests")({
  head: () => ({
    meta: [
      { title: "Guests · Graywork" },
      { name: "description", content: "Guest directory, room assignments and onboarding." },
    ],
  }),
  component: GuestsPage,
});

const MOCK_ROOMS = [
  "Block A · Room 101",
  "Block A · Room 102",
  "Block A · Room 104",
  "Block B · Room 201",
  "Block B · Room 202",
  "Block B · Room 204",
  "Block C · Room 301",
  "Block C · Room 302",
];

function GuestsPage() {
  const navigate = useNavigate();
  const [guests, setGuests] = useState<InvitedGuest[]>(() => getGuests());
  const [showInviteSheet, setShowInviteSheet] = useState(false);

  // Invite Form States
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [room, setRoom] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  const [invitedGuest, setInvitedGuest] = useState<InvitedGuest | null>(null);
  const [copied, setCopied] = useState(false);

  function updateGuest(guestId: string, status: InvitedGuest["status"]) {
    const updated = guests.map((guest) =>
      guest.id === guestId
        ? {
            ...guest,
            status,
            lastSeen:
              status === "available"
                ? `${guest.room} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : status === "off_property"
                  ? "Off property"
                  : guest.lastSeen,
          }
        : guest,
    );
    setGuests(updated);
    saveGuests(updated);
    toast.success("Guest status updated.");
  }

  function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!room) {
      toast.error("Please select a room assignment.");
      return;
    }

    const uniqueId = `GST-${Math.floor(100 + Math.random() * 900)}`;
    const randomSlug = Math.random().toString(36).substring(2, 7);
    const inviteLink = `graywork.io/in/riv-${randomSlug}`;

    const newGuest: InvitedGuest = {
      id: uniqueId,
      name,
      phone,
      email,
      room,
      checkIn,
      checkOut,
      status: "invited",
      inviteLink,
      lastSeen: "Invited"
    };

    const updated = [newGuest, ...guests];
    setGuests(updated);
    saveGuests(updated);
    setInvitedGuest(newGuest);
    toast.success("Guest Invitation Created!");
  }

  function handleCopyLink(link: string) {
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  function resetInviteForm() {
    setName("");
    setPhone("");
    setEmail("");
    setRoom("");
    setCheckIn("");
    setCheckOut("");
    setInvitedGuest(null);
    setShowInviteSheet(false);
  }

  return (
    <AppShell title="Guests">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Guests</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track every person staying on the premises and their location status.
          </p>
        </div>
        <Button onClick={() => setShowInviteSheet(true)} className="cursor-pointer font-bold shadow-sm">
          <UserPlus className="h-4 w-4 mr-1.5" />
          Invite guest
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
        {guests.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground text-sm">
            No guests registered. Tap "Invite guest" to get started.
          </div>
        ) : (
          guests.map((guest) => (
            <article key={guest.id} className="border-b border-border p-4 last:border-b-0 hover:bg-secondary/15 transition-all">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{guest.name}</p>
                    <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-1.5 py-0.2 rounded">
                      {guest.id}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {guest.room} · {guest.phone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={guest.status === "invited" ? "outline" : guest.status === "checked_out" ? "secondary" : "default"}>
                    {guest.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                <span className="text-muted-foreground">
                  Stay: <strong className="text-foreground">{guest.checkIn}</strong> to <strong className="text-foreground">{guest.checkOut}</strong>
                </span>
                <span className="text-muted-foreground">Visitors check-in: <strong className="text-foreground">{guest.visitors || 0}</strong></span>
                <span className="flex items-center gap-1 font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span className="text-foreground">{guest.lastSeen || "Location pending"}</span>
                </span>
              </div>
              
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateGuest(guest.id, "available")}
                    className="cursor-pointer text-xs"
                  >
                    On property
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateGuest(guest.id, "off_property")}
                    className="cursor-pointer text-xs"
                  >
                    Off property
                  </Button>
                  <Button 
                    size="sm" 
                    variant="secondary"
                    onClick={() => updateGuest(guest.id, "checked_out")}
                    className="cursor-pointer text-xs"
                  >
                    Check out
                  </Button>
                </div>

                {guest.inviteLink && (
                  <button
                    onClick={() => handleCopyLink(guest.inviteLink!)}
                    className="text-xs font-semibold text-accent flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Copy check-in link
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {/* Invite Guest Slide Sheet */}
      <Sheet open={showInviteSheet} onOpenChange={(open) => !open && resetInviteForm()}>
        <SheetContent className="bg-card text-foreground border-l border-border p-6 w-full max-w-md overflow-y-auto">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-accent" />
              Invite Guest
            </SheetTitle>
            <SheetDescription className="text-left text-xs text-muted-foreground mt-1">
              Assign accommodation and generate a secure mobile check-in invitation link.
            </SheetDescription>
          </SheetHeader>

          {invitedGuest ? (
            <div className="py-6 text-center space-y-4">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-success/20 text-success-foreground">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold">Invitation Created!</h2>
              <p className="text-xs text-muted-foreground">
                Check-in details have been prepared for{" "}
                <strong className="text-foreground">{invitedGuest.name}</strong>.
              </p>

              <div className="rounded-xl bg-secondary/35 p-4 text-left border border-border space-y-3 text-xs">
                <div>
                  <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[9px]">
                    Room Assignment
                  </p>
                  <p className="font-bold text-foreground mt-0.5">{invitedGuest.room}</p>
                </div>

                <div>
                  <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[9px] mt-2">
                    Stay Period
                  </p>
                  <p className="font-medium text-foreground mt-0.5">
                    {invitedGuest.checkIn} to {invitedGuest.checkOut}
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[9px] mt-2">
                    Mobile Access Link
                  </p>
                  <p className="font-mono bg-background border border-border p-2 rounded mt-1 select-all overflow-x-auto whitespace-nowrap text-foreground text-[11px]">
                    {invitedGuest.inviteLink}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-4">
                <Button
                  onClick={() => handleCopyLink(invitedGuest.inviteLink!)}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? "Copied!" : "Copy Link"}
                </Button>
                <a
                  href={`https://wa.me/${invitedGuest.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `Hello ${invitedGuest.name}, your accommodation at Rivergate Staff Residence is ready. Room: ${invitedGuest.room}. Check-in link: https://${invitedGuest.inviteLink}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-accent text-accent-foreground text-sm font-semibold hover:opacity-90 shadow-md transition-colors"
                >
                  <Send className="mr-2 h-4 w-4" /> Send on WhatsApp
                </a>
                <Button onClick={resetInviteForm} variant="ghost" className="mt-2 text-xs cursor-pointer">
                  Invite Another Guest
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInviteSubmit} className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="guestName">Guest Full Name</Label>
                <Input
                  id="guestName"
                  required
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="guestPhone">WhatsApp Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="guestPhone"
                    required
                    type="tel"
                    placeholder="+234 803 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-9 bg-background"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="guestEmail">Email Address (Optional)</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="guestEmail"
                    type="email"
                    placeholder="john.doe@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 bg-background"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Room Assignment</Label>
                <Select value={room} onValueChange={setRoom}>
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="Select an available room" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_ROOMS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="checkIn">Check-in Date</Label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="checkIn"
                      required
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="pl-9 bg-background"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkOut">Check-out Date</Label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="checkOut"
                      required
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="pl-9 bg-background"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowInviteSheet(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" className="cursor-pointer font-bold shadow-sm">
                  Send Invitation
                </Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </AppShell>
  );
}
