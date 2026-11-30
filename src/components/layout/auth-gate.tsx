"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { usePreferencesStore } from "@/stores/preferences-store";

const PUBLIC_PREFIXES = [
  "/",
  "/login",
  "/register",
  "/privacy",
  "/terms",
  "/risk-disclosure",
];

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const onboardingComplete = usePreferencesStore((s) => s.onboardingComplete);

  useEffect(() => {
    const isPublic =
      PUBLIC_PREFIXES.includes(pathname) ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/register");

    if (isPublic) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (
      !onboardingComplete &&
      pathname !== "/onboarding" &&
      !pathname.startsWith("/onboarding")
    ) {
      router.replace("/onboarding");
    }
  }, [isAuthenticated, onboardingComplete, pathname, router]);

  return <>{children}</>;
}
