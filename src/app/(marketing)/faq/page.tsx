import type { Metadata } from "next";
import Link from "next/link";
import {
  MarketingFooter,
  MarketingHeader,
} from "@/components/marketing/marketing-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Common questions about StrikeIQ, risk, and demo data.",
};

const faqs = [
  {
    q: "Is StrikeIQ a brokerage?",
    a: "No. StrikeIQ is a decision-support platform. You execute trades independently through brokers like Robinhood, Webull, or Fidelity.",
  },
  {
    q: "Does StrikeIQ guarantee profits?",
    a: "No. Markets are uncertain. Assessments can be wrong, incomplete, or invalidated. Never risk money you cannot afford to lose.",
  },
  {
    q: "What do CALL, PUT, and WAIT mean?",
    a: "CALL highlights constructive upside conditions, PUT highlights constructive downside conditions, and WAIT means there is no clear, supported directional setup right now.",
  },
  {
    q: "Is the demo data real?",
    a: "Demo mode uses clearly labeled simulated data so you can explore the product without paid market-data subscriptions.",
  },
  {
    q: "Can StrikeIQ place trades for me?",
    a: "No. Automated brokerage execution is intentionally out of scope. Paper trading is simulated practice only.",
  },
  {
    q: "What happens if market data is unavailable?",
    a: "In live mode, StrikeIQ shows a clear error instead of silently substituting mock data.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 md:pt-16">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          FAQ
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Straight answers about what StrikeIQ is — and what it isn’t.
        </p>

        <dl className="mt-14 space-y-10">
          {faqs.map((item) => (
            <div key={item.q}>
              <dt className="text-lg font-medium">{item.q}</dt>
              <dd className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 flex flex-wrap gap-3">
          <Button render={<Link href="/register" />}>Get Started Free</Button>
          <Button variant="outline" render={<Link href="/risk-disclosure" />}>
            Risk disclosure
          </Button>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
