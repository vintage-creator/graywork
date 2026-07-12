import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, ArrowLeft, Shield, Wrench, AlertCircle } from "lucide-react";

import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service · Graywork" },
      { name: "description", content: "Graywork operational terms of service, facility agreements and technician SLAs." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <AppShell title="Terms of Service">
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
          <span className="text-[10px] font-mono text-muted-foreground">Last Updated: July 12, 2026</span>
        </div>

        {/* Hero Section */}
        <section className="rounded-2xl border border-border bg-gradient-to-br from-sidebar to-sidebar-accent p-6 text-white shadow-[var(--shadow-elevated)] relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 h-32 w-32 bg-accent/15 blur-xl pointer-events-none" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 border border-white/20">
              <FileText className="h-6 w-6 text-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Terms of Service</h1>
              <p className="text-xs text-white/70 mt-1">
                Facility operational agreements, technician expectations, and service licensing.
              </p>
            </div>
          </div>
        </section>

        {/* Terms Sections */}
        <div className="space-y-4">
          
          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Shield className="h-4 w-4 text-accent" />
              1. Acceptance of Terms
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              By accessing the Graywork workspace portals, you agree to comply with our security protocols, gate clearance procedures, and directory rules. These terms apply to all registered Facility Managers, Technicians, shift workers, and staying guests.
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Wrench className="h-4 w-4 text-success" />
              2. Operational Responsibilities
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The operational rules outline the following parameters:
            </p>
            <ul className="text-xs text-muted-foreground space-y-2 pl-4 list-disc">
              <li>
                <strong>Managers:</strong> Responsible for auditing stock inventory, reassigning departments in the personnel directory, and reviewing completion notes for closed work orders.
              </li>
              <li>
                <strong>Technicians & Workers:</strong> Expected to start the job timer when beginning a task, pause it for intermediate delays, and upload a valid verification photo upon task completion.
              </li>
              <li>
                <strong>Guests & Tenants:</strong> Agree to request room amenities in good faith and report facility issues (broken lights, water leaks) immediately upon spotting them to allow appropriate scheduling.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-destructive" />
              3. Service Level Agreements (SLAs)
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Work orders are categorized by urgency upon entry. High-priority orders require immediate technician dispatch and are flagged as Overdue if they are not resolved within 24 hours. The active shift duration timer tracks technician compliance and speed indexes.
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-accent" />
              4. Disclaimer & Prototyping Scope
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Graywork is an interactive prototype platform demonstrating mobile-first facility and guest management dashboards. All worker timers, barcode viewfinders, and logs are simulated. No actual credit card billing or legal real estate leasing transactions are executed on this platform.
            </p>
          </section>
        </div>

        {/* Footer Support Panel */}
        <div className="rounded-2xl border border-border bg-secondary/30 p-4 text-center text-xs text-muted-foreground">
          For legal inquiries, contact the Operations Legal desk at{" "}
          <a href="mailto:terms@graydawn.net" className="font-semibold text-foreground hover:underline">
            terms@graydawn.net
          </a>
        </div>
      </div>
    </AppShell>
  );
}
