"use client";

import { useEffect, useState } from "react";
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

function isPublicPath(pathname: string) {
  return (
    PUBLIC_PREFIXES.includes(pathname) ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  );
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authReady = useAuthStore((s) => s.authReady);
  const onboardingComplete = usePreferencesStore((s) => s.onboardingComplete);
  const [prefsReady, setPrefsReady] = useState(false);

  useEffect(() => {
    const api = usePreferencesStore.persist;
    if (!api?.hasHydrated) {
      setPrefsReady(true);
      return;
    }
    if (api.hasHydrated()) {
      setPrefsReady(true);
      return;
    }
    return api.onFinishHydration(() => {
      setPrefsReady(true);
    });
  }, []);

  useEffect(() => {
    if (!authReady || !prefsReady) return;

    if (isPublicPath(pathname)) return;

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
  }, [
    authReady,
    prefsReady,
    isAuthenticated,
    onboardingComplete,
    pathname,
    router,
  ]);

  // Never replace the tree while restoring — that blocks instant-navigation
  // validation and drops child segments. Redirect only after auth is ready.
  return <>{children}</>;
}
