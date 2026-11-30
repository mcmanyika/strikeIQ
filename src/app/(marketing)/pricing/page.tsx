import type { Metadata } from "next";
import Link from "next/link";
import {
  MarketingFooter,
  MarketingHeader,
} from "@/components/marketing/marketing-shell";
import { Button } from "@/components/ui/button";
import { SUBSCRIPTION_TIERS } from "@/config/app";

export const metadata: Metadata = {
  title: "Pricing",
  description: "StrikeIQ Elite — expanded watchlist, advanced analytics, and more.",
};

export default function PricingPage() {
  const tier = SUBSCRIPTION_TIERS.find((t) => t.id === "elite");
  if (!tier) return null;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl px-4 pt-10 pb-20 md:pt-16">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Pricing
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          One plan. Full access.
        </p>

        <div className="mt-14 border-y border-border py-8">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
            <div>
              <h2 className="text-xl font-semibold">{tier.name}</h2>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {tier.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
            <div className="md:text-right">
              <p className="text-3xl font-semibold tabular-nums">
                ${tier.priceMonthly}
                <span className="text-sm font-normal text-muted-foreground">
                  /mo
                </span>
              </p>
              <Button className="mt-4" render={<Link href="/register" />}>
                Get started
              </Button>
            </div>
          </div>
        </div>

        <p className="mt-10 text-sm text-muted-foreground">
          Stripe Checkout is not live in demo mode. Review the{" "}
          <Link
            href="/risk-disclosure"
            className="underline underline-offset-4 hover:text-foreground"
          >
            risk disclosure
          </Link>{" "}
          before upgrading in production.
        </p>
      </main>

      <MarketingFooter />
    </div>
  );
}
