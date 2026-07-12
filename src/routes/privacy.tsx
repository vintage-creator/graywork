import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, ArrowLeft, Lock, FileText, CheckCircle2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy · Graywork" },
      { name: "description", content: "Graywork operational privacy policy, gate security logging and data isolation protocols." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <AppShell title="Privacy Policy">
      <div className="mx-auto max-w-3xl space-y-6">
        
        {/* Back Link Header */}
        <div className="flex items-center justify-between pb-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <span className="text-[10px] font-mono text-muted-foreground">Effective Date: July 12, 2026</span>
        </div>

        {/* Hero Section */}
        <section className="rounded-2xl border border-border bg-gradient-to-br from-sidebar to-sidebar-accent p-6 text-white shadow-[var(--shadow-elevated)] relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 h-32 w-32 bg-success/15 blur-xl pointer-events-none" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 border border-white/20">
              <ShieldCheck className="h-6 w-6 text-success" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Privacy Policy</h1>
              <p className="text-xs text-white/70 mt-1">
                How we protect your facility, guest, and worker data at Graywork.
              </p>
            </div>
          </div>
        </section>

        {/* Detailed Sections */}
        <div className="space-y-4">
          
          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Lock className="h-4 w-4 text-accent" />
              1. Information We Collect
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We process operational data necessary to facilitate real-time property management. This includes:
            </p>
            <ul className="text-xs text-muted-foreground space-y-2 pl-4 list-disc">
              <li>
                <strong>Personnel Directory:</strong> Staff names, phone numbers, department assignments, and availability shifts.
              </li>
              <li>
                <strong>Guest & Onboarding Logs:</strong> Guest names, contact details, stay durations, and room keycard allocations.
              </li>
              <li>
                <strong>Security Barcode Entries:</strong> Simulated camera viewfinder logs, scanned gate credentials, and check-in/out stamps.
              </li>
              <li>
                <strong>Worker Activity Timer Logs:</strong> Ticking timers, duration indexes, completion notes, and verification photos uploaded for completed tasks.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" />
              2. Role-Based Data Isolation
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Graywork enforces strict role-based access control (RBAC) to maintain privacy across different tiers of operations:
            </p>
            <ul className="text-xs text-muted-foreground space-y-2 pl-4 list-disc">
              <li>
                <strong>Guests:</strong> Limited to requesting room services, dispatching errand requests, and reporting room-specific maintenance issues. Guests cannot see other rooms, stock levels, or work orders.
              </li>
              <li>
                <strong>Workers:</strong> Limited to active queue jobs, completion forms, task timers, and relevant facility alerts. Workers cannot see guests directory indexes or invoice reports.
              </li>
              <li>
                <strong>Managers:</strong> Full visibility across personnel performance checklists, stock audits, occupancy rates, and security gate check-in timelines.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-accent" />
              3. Security Barcode & Gate Logs
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Simulated gate scanning barcodes decoded at the security checkpoints are used solely to log visitor occupancy status. Location services (checked-in on property) are utilized to track active guest numbers in the event of building emergencies or fire evacuations. No biometric data is recorded or stored.
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              4. Data Retention & Control
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              All mock operational datasets, logs, checklists, and active timers are cached locally within the device's storage (`localStorage`). Clearing site cookies or application storage resets the database cache to default values. If you have questions regarding the data configuration, please email our support team.
            </p>
          </section>
        </div>

        {/* Footer Support Panel */}
        <div className="rounded-2xl border border-border bg-secondary/30 p-4 text-center text-xs text-muted-foreground">
          Have questions? Contact our Operations Compliance officer at{" "}
          <a href="mailto:privacy@graydawn.net" className="font-semibold text-foreground hover:underline">
            privacy@graydawn.net
          </a>
        </div>
      </div>
    </AppShell>
  );
}
