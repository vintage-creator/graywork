import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  UserPlus,
  Calendar,
  Mail,
  Phone,
  Copy,
  Send,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getGuests, saveGuests, InvitedGuest } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/invite-guest")({
  head: () => ({
    meta: [
      { title: "Invite Guest · Graywork" },
      {
        name: "description",
        content: "Send check-in links and room assignments to incoming guests.",
      },
    ],
  }),
  component: InviteGuest,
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

function InviteGuest() {
  const navigate = useNavigate();
  const [guests, setGuests] = useState<InvitedGuest[]>(() => getGuests());
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [room, setRoom] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  const [invitedGuest, setInvitedGuest] = useState<InvitedGuest | null>(null);
  const [copied, setCopied] = useState(false);

  function handleSubmit(e: React.FormEvent) {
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
    };

    const updated = [newGuest, ...guests];
    setGuests(updated);
    saveGuests(updated);
    setInvitedGuest(newGuest);
    toast.success("Guest Invitation Created!", {
      description: `Sent check-in link to ${name}.`,
      action: {
        label: "View guests",
        onClick: () => navigate({ to: "/guests" }),
      },
    });
  }

  function handleCopyLink(link: string) {
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  function resetForm() {
    setName("");
    setPhone("");
    setEmail("");
    setRoom("");
    setCheckIn("");
    setCheckOut("");
    setInvitedGuest(null);
  }

  return (
    <AppShell title="Invite Guest">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight lg:hidden">Invite Guest</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Send room assignments and instant check-in access links.
          </p>
        </div>
      </div>

      {invitedGuest ? (
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-[var(--shadow-elevated)]">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-success/20 text-success-foreground">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold">Invitation Generated!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Check-in details have been prepared for{" "}
            <strong className="text-foreground">{invitedGuest.name}</strong>.
          </p>

          <div className="my-6 rounded-xl bg-secondary/50 p-4 text-left border border-border">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Room Assignment
            </p>
            <p className="text-sm font-semibold mt-0.5">{invitedGuest.room}</p>

            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-3">
              Stay Period
            </p>
            <p className="text-xs mt-0.5 font-medium">
              {invitedGuest.checkIn} to {invitedGuest.checkOut}
            </p>

            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-3">
              Access Link
            </p>
            <p className="text-xs font-mono bg-background border border-border p-2 rounded mt-1 select-all overflow-x-auto whitespace-nowrap">
              {invitedGuest.inviteLink}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              onClick={() => handleCopyLink(invitedGuest.inviteLink)}
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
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
            <Button onClick={resetForm} variant="ghost" className="mt-2 text-xs">
              Invite Another Guest
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Invitation Form */}
          <div className="lg:col-span-2 space-y-4">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] space-y-4"
            >
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <UserPlus className="h-5 w-5 text-accent" />
                <h2 className="font-semibold">New Guest Registration</h2>
              </div>

              <div>
                <Label htmlFor="guestName">Guest Full Name</Label>
                <Input
                  id="guestName"
                  required
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="guestPhone">WhatsApp Phone Number</Label>
                  <div className="relative mt-1.5">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="guestPhone"
                      required
                      type="tel"
                      placeholder="+234 803 123 4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="guestEmail">Email Address (Optional)</Label>
                  <div className="relative mt-1.5">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="guestEmail"
                      type="email"
                      placeholder="john.doe@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Room Assignment</Label>
                <div className="mt-1.5">
                  <Select value={room} onValueChange={setRoom}>
                    <SelectTrigger className="w-full">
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="checkIn">Check-in Date</Label>
                  <div className="relative mt-1.5">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="checkIn"
                      required
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="checkOut">Check-out Date</Label>
                  <div className="relative mt-1.5">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="checkOut"
                      required
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full bg-primary hover:opacity-90">
                  Send Check-in Invite
                </Button>
              </div>
            </form>
          </div>

          {/* Recent Invitations */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Invitations
            </h2>

            <div className="space-y-2.5">
              {guests.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-sm leading-tight">{g.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{g.room}</p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success-foreground">
                      {g.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
                    <span>
                      {g.checkIn} to {g.checkOut}
                    </span>
                    <button
                      onClick={() => handleCopyLink(g.inviteLink)}
                      className="inline-flex items-center gap-1 hover:text-foreground text-accent font-medium"
                    >
                      <Copy className="h-3 w-3" /> Copy Link
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
