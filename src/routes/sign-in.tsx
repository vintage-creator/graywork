import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Users,
  Scan,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { GrayworkLogo } from "@/components/graywork-logo";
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
import { useAuth, type UserRole } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sign-in")({
  head: () => ({
    meta: [
      { title: "Sign In · Graywork" },
      { name: "description", content: "Sign in to your facility workspace." },
    ],
  }),
  component: SignIn,
});

const facilities = [
  { label: "Warehouse & Factories", name: "Graydock Warehouse" },
  { label: "Apartment Building", name: "Rivergate Apartments" },
  { label: "Office Buildings", name: "Dawn Tower Offices" },
  { label: "Guest House", name: "Rivergate Guest House" },
];

const MOCK_CREDENTIALS: Record<UserRole, { email: string; pass: string }> = {
  "Facility Manager": { email: "manager@rivergate.example", pass: "graywork-demo" },
  Worker: { email: "worker@rivergate.example", pass: "graywork-demo" },
  Guest: { email: "guest@rivergate.example", pass: "graywork-demo" },
  Security: { email: "security@rivergate.example", pass: "graywork-demo" },
};

const ROLE_META: Record<
  UserRole,
  { icon: any; blurb: string }
> = {
  "Facility Manager": { icon: ShieldCheck, blurb: "Oversight" },
  Worker: { icon: Briefcase, blurb: "Shift tasks" },
  Guest: { icon: Users, blurb: "Amenity request" },
  Security: { icon: Scan, blurb: "Gate & scanner" },
};

const STEPS = [
  { step: 1, label: "Workspace" },
  { step: 2, label: "Credentials" },
] as const;

function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const initialFacility =
    typeof window !== "undefined"
      ? facilities.find(
          (facility) => facility.name === localStorage.getItem("graywork_facility_name"),
        ) || facilities[0]
      : facilities[0];

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedFacility, setSelectedFacility] = useState(initialFacility);
  const [role, setRole] = useState<UserRole>("Facility Manager");
  const [email, setEmail] = useState(MOCK_CREDENTIALS["Facility Manager"].email);
  const [password, setPassword] = useState(MOCK_CREDENTIALS["Facility Manager"].pass);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setEmail(MOCK_CREDENTIALS[selectedRole].email);
    setPassword(MOCK_CREDENTIALS[selectedRole].pass);
    setErrors({});
  };

  function handleContinue() {
    setStep(2);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) nextErrors.email = "Enter your email address.";
    if (!password.trim()) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Enter your email and password.");
      return;
    }

    setIsSubmitting(true);

    const names: Record<UserRole, { firstName: string; lastName: string }> = {
      "Facility Manager": { firstName: "Amaka", lastName: "Okoye" },
      Worker: { firstName: "Ibrahim", lastName: "K." },
      Guest: { firstName: "Emeka", lastName: "Nwosu" },
      Security: { firstName: "Tunde", lastName: "F. (Security)" },
    };

    // Small delay so the loading state is perceptible rather than instant.
    window.setTimeout(() => {
      login(role, names[role], {
        facility: selectedFacility.name,
        facilityType: selectedFacility.label,
        email,
      });
      toast.success("Signed in", { description: `${role} dashboard loaded.` });
      navigate({ to: role === "Guest" ? "/guest-dashboard" : "/" });
    }, 350);
  }

  return (
    <main className="flex min-h-screen w-full flex-col bg-background lg:grid lg:grid-cols-[440px_1fr] overflow-x-hidden">
      <section className="hidden border-r border-border bg-sidebar p-10 text-sidebar-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="transition-all duration-300">
          <GrayworkLogo tone="light" />
        </div>

        <div className="space-y-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/45">
            Secure workspace access
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-white transition-all duration-300 leading-tight">
            {selectedFacility.name}
          </h1>
          <p className="max-w-xs text-sm leading-6 text-sidebar-foreground/65">
            Select the facility workspace and role for this session. Each role opens a different
            operational surface with scoped navigation and permissions.
          </p>
          <div className="space-y-3 rounded-2xl border border-sidebar-border/40 bg-sidebar-accent/45 p-4">
            {["Role-based dashboard", "Facility-specific records", "Session workspace context"].map(
              (item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-sidebar-primary" />
                  {item}
                </div>
              ),
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-sidebar-foreground/40">
          <Building2 className="h-3.5 w-3.5 text-sidebar-primary" />
          <span>{selectedFacility.label}</span>
        </div>
      </section>

      <section className="flex min-h-screen w-full flex-col px-4 py-8 sm:py-12 lg:px-8">
        <div className="w-full max-w-lg mx-auto my-auto space-y-6">
          <div className="flex items-center justify-between">
            <Button asChild variant="ghost" className="h-9 px-3 -ml-3 text-xs font-semibold text-muted-foreground hover:text-foreground">
              <Link to="/">
                <ArrowLeft className="mr-2 h-3.5 w-3.5" />
                Back to start
              </Link>
            </Button>
            
            <div className="lg:hidden">
              <GrayworkLogo showWordmark={true} size={28} />
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Sign in
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {step === 1
                ? "Choose the facility and access profile for this login session."
                : "Enter your credentials to open the dashboard."}
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s.step} className="flex flex-1 items-center gap-2">
                <div className="flex flex-1 flex-col gap-1.5">
                  <div
                    className={cn(
                      "h-1.5 rounded-full transition-colors",
                      step >= s.step ? "bg-accent" : "bg-border",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      step >= s.step ? "text-accent" : "text-muted-foreground",
                    )}
                  >
                    {s.step}. {s.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
            {step === 1 ? (
              <div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="facility-select"
                    className="text-xs font-bold text-muted-foreground uppercase tracking-wider"
                  >
                    Facility
                  </Label>
                  <Select
                    value={selectedFacility.label}
                    onValueChange={(val) => {
                      const matched = facilities.find((f) => f.label === val);
                      if (matched) setSelectedFacility(matched);
                    }}
                  >
                    <SelectTrigger id="facility-select" className="h-auto bg-background py-2.5 w-full overflow-hidden">
                      <div className="flex items-center gap-2.5 text-left min-w-0 w-full">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                          <Building2 className="h-4 w-4 text-accent" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold truncate">
                            <SelectValue />
                          </div>
                          <p className="text-xs font-normal text-muted-foreground truncate">
                            {selectedFacility.name}
                          </p>
                        </div>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {facilities.map((fac) => (
                        <SelectItem key={fac.label} value={fac.label}>
                          {fac.label} <span className="text-muted-foreground">— {fac.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="mt-5 space-y-1.5">
                  <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Sign in as
                  </Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(["Facility Manager", "Worker", "Guest", "Security"] as UserRole[]).map((r) => {
                      const active = role === r;
                      const RoleIcon = ROLE_META[r].icon;
                      return (
                        <button
                          key={r}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleRoleSelect(r)}
                          className={cn(
                            "flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-all active:scale-[0.97] cursor-pointer",
                            active
                              ? "border-accent bg-accent/10 ring-2 ring-accent/20 shadow-sm"
                              : "border-border bg-background hover:bg-secondary/40",
                          )}
                        >
                          <RoleIcon
                            className={cn(
                              "h-4 w-4",
                              active ? "text-accent" : "text-muted-foreground",
                            )}
                          />
                          <span
                            className={cn(
                              "truncate text-xs font-bold",
                              active ? "text-accent-foreground" : "text-muted-foreground",
                            )}
                          >
                            {r.replace("Facility ", "")}
                          </span>
                          <span className="hidden text-[10px] font-medium leading-tight text-muted-foreground sm:block">
                            {ROLE_META[r].blurb}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleContinue}
                  className="mt-5 w-full py-5 font-bold cursor-pointer"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-border bg-background p-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                    <Building2 className="h-4 w-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {selectedFacility.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Signing in as {role}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="text-xs font-bold text-muted-foreground uppercase tracking-wider"
                  >
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      autoFocus
                      value={email}
                      aria-invalid={Boolean(errors.email)}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className={cn(
                        "pl-9 bg-background",
                        errors.email && "border-destructive focus-visible:ring-destructive/30",
                      )}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs font-medium text-destructive">{errors.email}</p>
                  )}
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="password"
                      className="text-xs font-bold text-muted-foreground uppercase tracking-wider"
                    >
                      Password
                    </Label>
                    <button
                      type="button"
                      className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                      onClick={() =>
                        toast.info("Contact your facility admin to reset your password.")
                      }
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      aria-invalid={Boolean(errors.password)}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (errors.password)
                          setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      className={cn(
                        "pl-9 pr-9 bg-background",
                        errors.password && "border-destructive focus-visible:ring-destructive/30",
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs font-medium text-destructive">{errors.password}</p>
                  )}
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Demo credentials are filled in automatically for the selected role — edit them
                  freely, or continue as-is.
                </p>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-4 w-full py-5 font-bold cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Signing in…
                    </span>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4 mr-2" />
                      Continue as {role.replace("Facility ", "")}
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground pt-2">
            New facility?{" "}
            <Link to="/sign-up" className="font-semibold text-primary hover:underline">
              Create workspace
            </Link>
          </p>

          <p className="text-center text-[10px] text-muted-foreground/50 pt-4 border-t border-border mt-4">
            By continuing, you agree to our{" "}
            <Link to="/terms" className="font-medium hover:underline hover:text-foreground">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-medium hover:underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}