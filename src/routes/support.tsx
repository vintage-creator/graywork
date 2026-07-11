import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MessageCircle, BookOpen, ExternalLink } from "lucide-react";

import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support · Graywork" },
      { name: "description", content: "Reach the Graywork team for help with facility management, onboarding and technical support." },
    ],
  }),
  component: Support,
});

const CONTACT = [
  {
    icon: Mail,
    label: "Email us",
    value: "Info@graydawn.net",
    href: "mailto:Info@graydawn.net",
    sub: "Replies within 4 hours",
  },
  {
    icon: Phone,
    label: "Call support",
    value: "+234 907 732 3249",
    href: "tel:+2349077323249",
    sub: "Mon–Sat · 8am–7pm WAT",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Chat with an agent",
    href: "https://wa.me/2349077323249",
    sub: "Fastest response",
  },
];

const FAQS = [
  {
    q: "How do I invite a new tenant?",
    a: "Create Order → Invite guest. Enter their phone number, they'll get a check-in link.",
  },
  {
    q: "Can housekeepers use this offline?",
    a: "Yes. Graywork caches your active shift so checklists still work with no signal — updates sync when you're back online.",
  },
  {
    q: "How do I escalate a repeat maintenance issue?",
    a: "Open the work order, tap Escalate. The Facility Manager and your regional lead are both notified.",
  },
];

function Support() {
  return (
    <AppShell title="Support">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight lg:hidden">Support</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We're here when the site can't wait for a manager visit.
        </p>
      </div>

      <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.32_0.01_250)] p-6 text-primary-foreground shadow-[var(--shadow-elevated)]">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">
          Graydawn Support
        </p>
        <h2 className="mt-2 text-xl font-bold">Talk to a real person.</h2>
        <p className="mt-1 max-w-md text-sm text-primary-foreground/70">
          Every Graywork customer gets a dedicated success lead. No bots, no ticket queues.
        </p>
      </div>

      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {CONTACT.map((c) => {
          const Icon = c.icon;
          return (
            <a
              key={c.label}
              href={c.href}
              className="group rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:border-primary/20 hover:shadow-[var(--shadow-elevated)]"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/20 text-accent-foreground">
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {c.label}
              </p>
              <p className="mt-1 font-semibold">{c.value}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{c.sub}</p>
            </a>
          );
        })}
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Frequently asked
          </h2>
        </div>
        <ul className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
          {FAQS.map((f, i) => (
            <li
              key={f.q}
              className={i !== FAQS.length - 1 ? "border-b border-border" : ""}
            >
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-medium">
                  {f.q}
                  <ExternalLink className="h-4 w-4 shrink-0 rotate-45 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-4 pb-4 text-sm text-muted-foreground">{f.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Graywork · Built by Graydawn · v0.1 (preview)
      </p>
    </AppShell>
  );
}
