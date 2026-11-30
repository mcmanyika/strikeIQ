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
  description:
    "StrikeIQ plans — Free, Pro, and Elite. Start free and upgrade when you need more.",
};

export default function PricingPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 md:pt-16">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Pricing
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Start free. Upgrade when you need more. Prices are initial business
          assumptions and remain configurable.
        </p>

        <div className="mt-14 space-y-0 divide-y divide-border border-y border-border">
          {SUBSCRIPTION_TIERS.map((tier) => (
            <div
              key={tier.id}
              className="grid gap-6 py-8 md:grid-cols-[1fr_auto] md:items-start"
            >
              <div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="text-xl font-semibold">{tier.name}</h2>
                  {tier.highlighted ? (
                    <span className="text-xs text-muted-foreground">
                      Most popular
                    </span>
                  ) : null}
                </div>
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
                <Button
                  className="mt-4"
                  variant={tier.highlighted ? "default" : "outline"}
                  render={<Link href="/register" />}
                >
                  {tier.priceMonthly === 0 ? "Get started free" : "Get started"}
                </Button>
              </div>
            </div>
          ))}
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
