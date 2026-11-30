import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export default function PrivacyPage() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-10">
      <Logo className="mb-8" />
      <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: Nov 30, 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          StrikeIQ collects account information, watchlist preferences, and
          product usage data to operate the service. In demo mode, preferences
          are stored locally in your browser.
        </p>
        <p>
          When Firebase and Stripe are connected, authentication identifiers,
          subscription status, and notification tokens may be stored on secure
          servers. We do not sell personal information.
        </p>
        <p>
          Market data redistributed through licensed providers remains subject
          to those provider agreements. Contact support to request account
          deletion once production auth is enabled.
        </p>
        <p>
          <Link href="/" className="underline underline-offset-4">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
