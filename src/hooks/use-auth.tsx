import { useState, useEffect } from "react";

export type UserRole = "Facility Manager" | "Worker" | "Guest" | "Security";

export interface UserProfile {
  firstName: string;
  lastName: string;
  role: UserRole;
  facility: string;
  facilityType?: string;
  email?: string;
  avatarInitials: string;
}

const DEFAULT_MANAGER: UserProfile = {
  firstName: "Amaka",
  lastName: "Okoye",
  role: "Facility Manager",
  facility: "Rivergate Staff Residence",
  avatarInitials: "AO",
};

const DEFAULT_WORKER: UserProfile = {
  firstName: "Ibrahim",
  lastName: "K.",
  role: "Worker",
  facility: "Rivergate Staff Residence",
  avatarInitials: "IK",
};

const DEFAULT_GUEST: UserProfile = {
  firstName: "Emeka",
  lastName: "Nwosu",
  role: "Guest",
  facility: "Rivergate Staff Residence",
  avatarInitials: "EN",
};

const DEFAULT_SECURITY: UserProfile = {
  firstName: "Tunde",
  lastName: "F. (Security)",
  role: "Security",
  facility: "Rivergate Staff Residence",
  avatarInitials: "TF",
};

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [onboarded, setOnboarded] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  // Helper to load current auth status
  const loadAuth = () => {
    const savedUser = localStorage.getItem("graywork_user");

    setUser(savedUser ? JSON.parse(savedUser) : null);
    setIsLoggedIn(localStorage.getItem("graywork_logged_in") === "true" && !!savedUser);
    setOnboarded(localStorage.getItem("graywork_onboarded") === "true");
    setLoading(false);
  };

  useEffect(() => {
    loadAuth();

    // Listen to changes in localStorage so multiple tabs/contexts sync
    const handleStorage = () => loadAuth();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const login = (
    role: UserRole,
    customName?: { firstName: string; lastName: string },
    options?: { facility?: string; facilityType?: string; email?: string },
  ) => {
    const profile: UserProfile = {
      firstName:
        customName?.firstName ||
        (role === "Facility Manager"
          ? DEFAULT_MANAGER.firstName
          : role === "Guest"
            ? DEFAULT_GUEST.firstName
            : role === "Security"
              ? DEFAULT_SECURITY.firstName
              : DEFAULT_WORKER.firstName),
      lastName:
        customName?.lastName ||
        (role === "Facility Manager"
          ? DEFAULT_MANAGER.lastName
          : role === "Guest"
            ? DEFAULT_GUEST.lastName
            : role === "Security"
              ? DEFAULT_SECURITY.lastName
              : DEFAULT_WORKER.lastName),
      role,
      facility:
        options?.facility ||
        localStorage.getItem("graywork_facility_name") ||
        "Rivergate Staff Residence",
      facilityType: options?.facilityType || localStorage.getItem("graywork_facility_type") || "",
      email: options?.email,
      avatarInitials: "",
    };
    profile.avatarInitials = (profile.firstName[0] || "") + (profile.lastName[0] || "");

    localStorage.setItem("graywork_user", JSON.stringify(profile));
    localStorage.setItem("graywork_facility_name", profile.facility);
    if (profile.facilityType) {
      localStorage.setItem("graywork_facility_type", profile.facilityType);
    }
    localStorage.setItem("graywork_logged_in", "true");
    localStorage.setItem("graywork_onboarded", "true");
    setUser(profile);
    setIsLoggedIn(true);
    setOnboarded(true);

    // Trigger custom event for state updates
    window.dispatchEvent(new Event("storage"));
  };

  const logout = () => {
    localStorage.removeItem("graywork_user");
    localStorage.removeItem("graywork_logged_in");
    setUser(null);
    setIsLoggedIn(false);
    window.dispatchEvent(new Event("storage"));
  };

  const completeOnboarding = (
    facilityName: string,
    managerName: { firstName: string; lastName: string },
  ) => {
    localStorage.setItem("graywork_facility_name", facilityName);
    localStorage.setItem("graywork_onboarded", "true");
    setOnboarded(true);

    // Automatically log in as the manager who onboarded
    login("Facility Manager", managerName);
    window.dispatchEvent(new Event("storage"));
  };

  const resetOnboarding = () => {
    localStorage.removeItem("graywork_onboarded");
    localStorage.removeItem("graywork_facility_name");
    logout();
    setOnboarded(false);
    window.dispatchEvent(new Event("storage"));
  };

  return {
    user,
    isLoggedIn,
    onboarded,
    loading,
    login,
    logout,
    completeOnboarding,
    resetOnboarding,
  };
}
