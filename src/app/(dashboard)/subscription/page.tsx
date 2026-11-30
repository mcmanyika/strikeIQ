import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SUBSCRIPTION_TIERS } from "@/config/app";

export default function SubscriptionPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subscription</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Prices are initial business assumptions. Stripe Checkout is not live
          until keys are configured — demo users are treated as Pro locally.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {SUBSCRIPTION_TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`rounded-2xl border p-5 ${
              tier.highlighted
                ? "border-foreground bg-card"
                : "border-border bg-card/80"
            }`}
          >
            <p className="font-semibold">{tier.name}</p>
            <p className="mt-2 text-3xl font-semibold">
              ${tier.priceMonthly}
              <span className="text-sm font-normal text-muted-foreground">
                /mo
              </span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {tier.features.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
            <Button
              className="mt-6 w-full"
              variant={tier.highlighted ? "default" : "outline"}
              disabled
            >
              Stripe unavailable in demo
            </Button>
          </div>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
            Review{" "}
        <Link href="/risk-disclosure" className="underline underline-offset-4">
          risk disclosures
        </Link>{" "}
        before upgrading in production.
      </p>
    </div>
  );
}
