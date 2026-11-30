"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import { fetchWatchlist } from "@/lib/firebase/watchlist";
import { useAuthStore } from "@/stores/auth-store";
import { useWatchlistStore } from "@/stores/watchlist-store";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setFirebaseUser = useAuthStore((s) => s.setFirebaseUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setItems = useWatchlistStore((s) => s.setItems);

  useEffect(() => {
    if (!isFirebaseClientConfigured()) return;

    const unsub = onAuthStateChanged(getFirebaseAuth(), async (user) => {
      if (!user) {
        clearSession();
        return;
      }

      setFirebaseUser({
        id: user.uid,
        email: user.email ?? "unknown@strikeiq.app",
        displayName: user.displayName ?? user.email?.split("@")[0] ?? "Trader",
        role: "user",
        plan: "pro",
        avatarUrl: user.photoURL ?? undefined,
      });

      try {
        const items = await fetchWatchlist(user.uid);
        if (items.length > 0) setItems(items);
      } catch {
        // Keep local watchlist if Firestore read fails
      }
    });

    return () => unsub();
  }, [setFirebaseUser, clearSession, setItems]);

  return <>{children}</>;
}
