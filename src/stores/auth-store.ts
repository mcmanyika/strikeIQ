"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DemoUser, UserRole } from "@/types";
import { isFirebaseClientConfigured } from "@/lib/firebase/client";

interface AuthState {
  user: DemoUser | null;
  isAuthenticated: boolean;
  authProvider: "demo" | "firebase";
  /** False until localStorage rehydrate + Firebase auth resolve (if configured). */
  authReady: boolean;
  setAuthReady: (ready: boolean) => void;
  setFirebaseUser: (user: DemoUser) => void;
  clearSession: () => void;
  login: (email: string, password?: string, displayName?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  setRole: (role: UserRole) => void;
}

const demoUser = (email: string, displayName: string): DemoUser => ({
  id: "demo-user-1",
  email,
  displayName,
  role: "user",
  plan: "pro",
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      authProvider: "demo",
      authReady: false,
      setAuthReady: (authReady) => set({ authReady }),
      setFirebaseUser: (user) =>
        set({ user, isAuthenticated: true, authProvider: "firebase" }),
      clearSession: () =>
        set({ user: null, isAuthenticated: false, authProvider: "demo" }),
      login: async (email, password = "demo1234", displayName) => {
        if (isFirebaseClientConfigured()) {
          const { signInWithEmailAndPassword } = await import("firebase/auth");
          const { getFirebaseAuth } = await import("@/lib/firebase/client");
          await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
          return;
        }
        set({
          user: demoUser(email, displayName ?? email.split("@")[0] ?? "Trader"),
          isAuthenticated: true,
          authProvider: "demo",
          authReady: true,
        });
      },
      loginWithGoogle: async () => {
        if (isFirebaseClientConfigured()) {
          const { GoogleAuthProvider, signInWithPopup } = await import(
            "firebase/auth"
          );
          const { getFirebaseAuth } = await import("@/lib/firebase/client");
          await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
          return;
        }
        set({
          user: demoUser("demo@strikeiq.app", "Demo Trader"),
          isAuthenticated: true,
          authProvider: "demo",
          authReady: true,
        });
      },
      register: async (email, password, displayName) => {
        if (isFirebaseClientConfigured()) {
          const { createUserWithEmailAndPassword, updateProfile } =
            await import("firebase/auth");
          const { getFirebaseAuth } = await import("@/lib/firebase/client");
          const cred = await createUserWithEmailAndPassword(
            getFirebaseAuth(),
            email,
            password,
          );
          if (displayName) {
            await updateProfile(cred.user, { displayName });
          }
          return;
        }
        set({
          user: demoUser(email, displayName),
          isAuthenticated: true,
          authProvider: "demo",
          authReady: true,
        });
      },
      logout: async () => {
        if (isFirebaseClientConfigured()) {
          try {
            const { signOut } = await import("firebase/auth");
            const { getFirebaseAuth } = await import("@/lib/firebase/client");
            await signOut(getFirebaseAuth());
          } catch {
            // fall through to local clear
          }
        }
        set({
          user: null,
          isAuthenticated: false,
          authProvider: "demo",
          authReady: true,
        });
      },
      setRole: (role) =>
        set((state) =>
          state.user ? { user: { ...state.user, role } } : state,
        ),
    }),
    {
      name: "strikeiq-auth",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        authProvider: state.authProvider,
      }),
      onRehydrateStorage: () => (state) => {
        // Demo auth is ready after rehydrate; Firebase waits for AuthProvider.
        if (!isFirebaseClientConfigured()) {
          state?.setAuthReady(true);
        }
      },
    },
  ),
);
