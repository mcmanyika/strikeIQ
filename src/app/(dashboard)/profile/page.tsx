"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { usePreferencesStore } from "@/stores/preferences-store";
import { useWatchlistStore } from "@/stores/watchlist-store";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const preferences = usePreferencesStore();
  const watchlistCount = useWatchlistStore((s) => s.items.length);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <Avatar size="lg">
            <AvatarFallback>
              {(user?.displayName ?? "D").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-semibold">
              {user?.displayName ?? "Demo Trader"}
            </p>
            <p className="text-sm text-muted-foreground">
              {user?.email ?? "demo@strikeiq.app"}
            </p>
            <p className="mt-1 text-xs capitalize text-muted-foreground">
              Plan: {user?.plan ?? "pro"} · Role: {user?.role ?? "user"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 space-y-3 text-sm">
        <p>
          Experience:{" "}
          <span className="font-medium capitalize">
            {preferences.experience ?? "Not set"}
          </span>
        </p>
        <p>
          Budget preference:{" "}
          <span className="font-medium">
            {preferences.budget?.replaceAll("_", " ") ?? "Not set"}
          </span>
        </p>
        <p>
          Style:{" "}
          <span className="font-medium capitalize">
            {preferences.style?.replaceAll("_", " ") ?? "Not set"}
          </span>
        </p>
        <p>
          Watchlist: <span className="font-medium">{watchlistCount} stocks</span>
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" render={<Link href="/settings" />}>
          Settings
        </Button>
        <Button variant="outline" render={<Link href="/subscription" />}>
          Subscription
        </Button>
        <Button variant="outline" render={<Link href="/onboarding" />}>
          Redo onboarding
        </Button>
        <Button
          variant="destructive"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
        >
          Log out
        </Button>
      </div>
    </div>
  );
}
