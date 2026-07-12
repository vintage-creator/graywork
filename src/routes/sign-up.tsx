import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  Check,
  ClipboardCheck,
  Eye,
  EyeOff,
  Hotel,
  House,
  Home,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserPlus,
  Users,
  Warehouse,
  Scan,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { GrayworkLogo } from "@/components/graywork-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, type UserRole } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Create Workspace · Graywork" },
      { name: "description", content: "Create a Graywork facility workspace." },
    ],
  }),
  component: SignUp,
});

const facilityTypes = [
  { label: "Hotels & Resorts", icon: Hotel },
  { label: "Warehouse & Factories", icon: Warehouse },
  { label: "Apartment Building", icon: Home },
  { label: "Office Buildings", icon: BriefcaseBusiness },
  { label: "Guest House", icon: House },
];

const ROLE_META: Record<UserRole, { desc: string; icon: any }> = {
  "Facility Manager": { desc: "Full operations", icon: ShieldCheck },
  Worker: { desc: "Assigned work", icon: Briefcase },
  Guest: { desc: "Guest services", icon: Users },
  Security: { desc: "Gate & scanner", icon: Scan },
};

function SignUp() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [facilityName, setFacilityName] = useState("Rivergate Hotel & Resort");
  const [facilityType, setFacilityType] = useState("Hotels & Resorts");

  const [firstName, setFirstName] = useState("Amaka");
  const [lastName, setLastName] = useState("Okoye");
  const [email, setEmail] = useState("manager@rivergate.example");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [role, setRole] = useState<UserRole>("Facility Manager");

  function validateStep(currentStep: number) {
    if (currentStep === 1) {
      if (!facilityName.trim()) {
        toast.error("Please enter a facility name.");
        return false;
      }
    } else if (currentStep === 2) {
      if (!firstName.trim() || !lastName.trim() || !email.trim()) {
        toast.error("Please complete all profile details.");
        return false;
      }
      if (!email.includes("@")) {
        toast.error("Please enter a valid email address.");
        return false;
      }
      if (password.length < 6) {
        toast.error("Password must be at least 6 characters.");
        return false;
      }
      if (password !== confirmPassword) {
        toast.error("Passwords don't match.");
        return false;
      }
    }
    return true;
  }

  // Single submit handler for the whole form: on steps 1–2 it validates and
  // advances (so pressing Enter in any field always does the right thing);
  // on step 3 it actually creates the workspace.
  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isSubmitting) return;

    if (step < 3) {
      if (validateStep(step)) setStep((s) => s + 1);
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      localStorage.setItem("graywork_facility_name", facilityName);
      localStorage.setItem("graywork_facility_type", facilityType);
      login(role, { firstName, lastName }, { facility: facilityName, facilityType, email });
      toast.success("Workspace created", { description: `${facilityName} is ready.` });
      navigate({ to: role === "Guest" ? "/guest-dashboard" : "/" });
    }, 500);
  }

  function handleBack(e: React.MouseEvent) {
    e.preventDefault();
    setStep((s) => s - 1);
  }

  const stepMeta = [
    {
      title: "Create workspace",
      desc: "Register the facility tenant and choose the operating model for rooms, people, service workflows, and inventory records.",
    },
    {
      title: "Owner profile",
      desc: "Create the first account for this workspace. This profile is used for access, records, and audit trails.",
    },
    {
      title: "Access profile",
      desc: "Choose which dashboard to open after setup. Managers, workers, and guests see different navigation and actions.",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-background px-4 py-8 sm:py-12 flex flex-col overflow-x-hidden">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] my-auto">
        <section className="flex flex-col justify-between lg:h-full py-4 lg:py-8">
          <div>
            <Button
              asChild
              variant="ghost"
              className="mb-6 lg:mb-8 -ml-3 text-muted-foreground hover:text-foreground"
            >
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to start
              </Link>
            </Button>
            <GrayworkLogo showWordmark />

            <div className="mt-6 lg:mt-8 transition-all duration-300">
              <span className="text-xs font-bold text-accent uppercase tracking-widest">
                Step {step} of 3
              </span>
              <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground transition-all duration-300">
                {stepMeta[step - 1].title}
              </h1>
              <p className="mt-3 max-w-md text-xs sm:text-sm leading-relaxed text-muted-foreground transition-all duration-300">
                {stepMeta[step - 1].desc}
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 mt-8 text-xs text-muted-foreground">
            <ClipboardCheck className="h-4 w-4 text-accent" />
            <span>Multi-tenant facility onboarding</span>
          </div>
        </section>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-elevated)]">
          <div className="flex items-center justify-between mb-8 select-none">
            {[1, 2, 3].map((num) => {
              const active = step === num;
              const completed = step > num;
              return (
                <div key={num} className="flex items-center flex-1 last:flex-initial">
                  <button
                    type="button"
                    disabled={num > step}
                    onClick={() => num < step && setStep(num)}
                    aria-label={`Step ${num}: ${stepMeta[num - 1].title}`}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold border transition-all duration-300",
                      num < step ? "cursor-pointer" : "cursor-default",
                      active &&
                        "border-primary bg-primary text-primary-foreground scale-110 shadow-md",
                      completed && "border-primary bg-primary/10 text-primary",
                      !active && !completed && "border-border bg-muted text-muted-foreground",
                    )}
                  >
                    {completed ? <Check className="h-4 w-4" /> : num}
                  </button>
                  {num < 3 && (
                    <div
                      className={cn(
                        "h-0.5 flex-1 mx-3 transition-all duration-500",
                        step > num ? "bg-primary" : "bg-border",
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {step === 1 && (
              <div className="space-y-4 animate-fade-in-up">
                <div className="mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <Building2 className="h-3.5 w-3.5" />
                    Facility profile
                  </span>
                </div>

                <div>
                  <Label htmlFor="facility">Facility name</Label>
                  <Input
                    id="facility"
                    value={facilityName}
                    onChange={(event) => setFacilityName(event.target.value)}
                    placeholder="e.g. Grand Plaza Hotel"
                    className="mt-1.5 bg-background"
                    autoFocus
                  />
                </div>

                <div>
                  <Label>Facility type</Label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {facilityTypes.map((type) => {
                      const active = facilityType === type.label;
                      const TypeIcon = type.icon;
                      return (
                        <button
                          key={type.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFacilityType(type.label)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-bold transition-all active:scale-[0.98] cursor-pointer",
                            active
                              ? "border-accent bg-accent/10 ring-2 ring-accent/20"
                              : "border-border bg-background hover:bg-secondary/40 text-muted-foreground",
                          )}
                        >
                          <div
                            className={cn(
                              "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                              active ? "bg-accent text-accent-foreground" : "bg-secondary",
                            )}
                          >
                            <TypeIcon className="h-4 w-4" />
                          </div>
                          <span className={active ? "text-foreground" : ""}>{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fade-in-up">
                <div className="mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <Mail className="h-3.5 w-3.5" />
                    Account owner
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="firstName">First name</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      className="mt-1.5 bg-background"
                      autoFocus
                    />
                  </div>

                  <div>
                    <Label htmlFor="lastName">Last name</Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      className="mt-1.5 bg-background"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="pl-9 bg-background"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative mt-1.5">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="pl-9 pr-9 bg-background"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                    <div className="relative mt-1.5">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className="pl-9 bg-background"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  At least 6 characters. You'll use this to sign back in.
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 animate-fade-in-up">
                <div className="mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                    Access profile
                  </span>
                </div>

                <div>
                  <Label>Launch workspace as</Label>
                  <div className="mt-2 grid gap-2 grid-cols-2 sm:grid-cols-4">
                    {(["Facility Manager", "Worker", "Guest", "Security"] as UserRole[]).map((item) => {
                      const active = role === item;
                      const meta = ROLE_META[item];
                      const RoleIcon = meta.icon;
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setRole(item)}
                          className={cn(
                            "rounded-xl border p-3 text-left text-xs font-semibold transition-all cursor-pointer",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <RoleIcon
                            className={cn(
                              "h-4 w-4 mb-1.5",
                              active ? "text-primary-foreground" : "text-muted-foreground",
                            )}
                          />
                          {item}
                          <span className="mt-1 block text-[10px] font-normal opacity-75">
                            {meta.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-border bg-secondary/35 text-sm space-y-2 mt-4">
                  <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground mb-3">
                    Review setup details
                  </p>
                  <div className="grid grid-cols-[80px_1fr] gap-y-1">
                    <span className="text-muted-foreground">Facility:</span>
                    <span className="font-bold text-foreground">{facilityName}</span>
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-semibold text-foreground">{facilityType}</span>
                    <span className="text-muted-foreground">Admin:</span>
                    <span className="font-semibold text-foreground">
                      {firstName} {lastName}
                    </span>
                    <span className="text-muted-foreground">Role:</span>
                    <span className="font-bold text-primary">{role}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 mt-6 border-t border-border">
              {step > 1 ? (
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleBack}
                  className="px-5 cursor-pointer"
                  disabled={isSubmitting}
                >
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <Button type="submit" className="px-6 font-bold cursor-pointer">
                  Continue
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 font-bold shadow-[var(--shadow-elevated)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-80"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                      Creating…
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-1.5" />
                      Create workspace
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
          
          <p className="mt-6 text-center text-xs text-muted-foreground pt-2">
            Already have a workspace?{" "}
            <Link to="/sign-in" className="font-semibold text-primary hover:underline">
              Sign in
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
      </div>
    </main>
  );
}