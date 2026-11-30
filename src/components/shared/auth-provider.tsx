"use client";

import { useEffect } from "react";
import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
} from "firebase/auth";
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import { fetchWatchlist } from "@/lib/firebase/watchlist";
import { useAuthStore } from "@/stores/auth-store";
import { useWatchlistStore } from "@/stores/watchlist-store";

function markAuthReadyWhenHydrated(setAuthReady: (ready: boolean) => void) {
  const api = useAuthStore.persist;
  if (!api?.hasHydrated) {
    setAuthReady(true);
    return;
  }
  if (api.hasHydrated()) {
    setAuthReady(true);
    return;
  }
  return api.onFinishHydration(() => {
    setAuthReady(true);
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setFirebaseUser = useAuthStore((s) => s.setFirebaseUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);
  const setItems = useWatchlistStore((s) => s.setItems);

  useEffect(() => {
    if (!isFirebaseClientConfigured()) {
      return markAuthReadyWhenHydrated(setAuthReady);
    }

    let cancelled = false;
    let unsubAuth: (() => void) | undefined;

    void (async () => {
      const auth = getFirebaseAuth();
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch {
        // Persistence may already be set.
      }
      if (cancelled) return;

      unsubAuth = onAuthStateChanged(auth, async (user) => {
        if (cancelled) return;

        if (!user) {
          clearSession();
          setAuthReady(true);
          return;
        }

        setFirebaseUser({
          id: user.uid,
          email: user.email ?? "unknown@strikeiq.app",
          displayName:
            user.displayName ?? user.email?.split("@")[0] ?? "Trader",
          role: "user",
          plan: "pro",
          avatarUrl: user.photoURL ?? undefined,
        });
        setAuthReady(true);

        try {
          const items = await fetchWatchlist(user.uid);
          if (!cancelled && items.length > 0) setItems(items);
        } catch {
          // Keep local watchlist if Firestore read fails
        }
      });
    })();

    return () => {
      cancelled = true;
      unsubAuth?.();
    };
  }, [setFirebaseUser, clearSession, setAuthReady, setItems]);

  return <>{children}</>;
}
