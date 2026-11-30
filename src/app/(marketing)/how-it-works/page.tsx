import type { Metadata } from "next";
import Link from "next/link";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import {
  MarketingFooter,
  MarketingHeader,
} from "@/components/marketing/marketing-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "You choose the stocks. StrikeIQ watches the market. You make the decision.",
};

const steps = [
  {
    title: "Select stocks",
    body: "Add the tickers you care about and keep your list focused.",
  },
  {
    title: "Understand the setup",
    body: "See CALL, PUT, or WAIT explained in plain English within seconds.",
  },
  {
    title: "Explore carefully",
    body: "Filter options by budget, review break-even and max loss, then decide in your own brokerage.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 md:pt-16">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          How it works
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          You choose the stocks. We watch the market. You make the decision.
        </p>

        <ol className="mt-14 space-y-8 border-l border-border pl-6">
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="absolute -left-[1.9rem] top-0.5 flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                {index + 1}
              </span>
              <p className="text-lg font-medium">{step.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>

        <section className="mt-20">
          <h2 className="text-2xl font-semibold tracking-tight">
            CALL, PUT, or WAIT
          </h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            One clear assessment per stock — with icons and labels, never color
            alone.
          </p>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            <div>
              <AssessmentBadge assessment="CALL" />
              <p className="mt-3 text-sm text-muted-foreground">
                Upside conditions look constructive. Still review the risks.
              </p>
            </div>
            <div>
              <AssessmentBadge assessment="PUT" />
              <p className="mt-3 text-sm text-muted-foreground">
                Downside conditions look constructive. Still review the risks.
              </p>
            </div>
            <div>
              <AssessmentBadge assessment="WAIT" />
              <p className="mt-3 text-sm text-muted-foreground">
                No clear edge. Monitoring is the right move.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-14 flex flex-wrap gap-3">
          <Button render={<Link href="/register" />}>Get Started Free</Button>
          <Button variant="outline" render={<Link href="/faq" />}>
            Read the FAQ
          </Button>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
