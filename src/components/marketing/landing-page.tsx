"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatPercent } from "@/lib/utils/format";

const previewRows = [
  {
    symbol: "AAL",
    name: "American Airlines",
    price: 12.95,
    change: 1.82,
    assessment: "CALL" as const,
    summary: "Buying momentum is increasing.",
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    price: 248.62,
    change: -2.14,
    assessment: "PUT" as const,
    summary: "Selling pressure is building.",
  },
  {
    symbol: "NVDA",
    name: "NVIDIA",
    price: 138.45,
    change: 0.64,
    assessment: "WAIT" as const,
    summary: "Signals conflict — wait for clarity.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/pricing" />}>
            Pricing
          </Button>
          <Button variant="ghost" render={<Link href="/login" />}>
            Log in
          </Button>
          <Button render={<Link href="/register" />}>Get Started Free</Button>
        </div>
      </header>

      {/* Hero — one composition */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-10 pt-10 md:pb-14 md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium tracking-wide text-muted-foreground">
            StrikeIQ
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-[3.25rem] md:leading-[1.1]">
            Make smarter options trading decisions.
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Track your favorite stocks, discover potential CALL and PUT setups,
            and understand the market in plain English.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" render={<Link href="/register" />}>
              Get Started Free
              <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/login" />}>
              Explore Demo
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mt-14 overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <p className="text-sm text-muted-foreground">Watchlist</p>
            <p className="text-xs text-caution">Demo data</p>
          </div>
          <ul>
            {previewRows.map((row, i) => (
              <li
                key={row.symbol}
                className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 ${
                  i < previewRows.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="font-medium">
                    {row.name}{" "}
                    <span className="text-muted-foreground">{row.symbol}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {row.summary}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-right tabular-nums">
                    <span className="font-semibold">
                      {formatCurrency(row.price)}
                    </span>
                    <span
                      className={`ml-2 text-sm ${
                        row.change >= 0 ? "text-bullish" : "text-bearish"
                      }`}
                    >
                      {formatPercent(row.change)}
                    </span>
                  </p>
                  <AssessmentBadge assessment={row.assessment} size="sm" />
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </section>

      {/* How it works — one job, no cards */}
      <section className="mx-auto w-full max-w-5xl px-4 py-16 md:py-20">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          How it works
        </h2>
        <p className="mt-2 text-muted-foreground">
          You choose the stocks. We watch the market. You make the decision.
        </p>
        <ol className="mt-10 space-y-6 border-l border-border pl-6">
          {[
            {
              title: "Select stocks",
              body: "Add the tickers you care about.",
            },
            {
              title: "Understand the setup",
              body: "See CALL, PUT, or WAIT explained in plain English.",
            },
            {
              title: "Explore carefully",
              body: "Filter options by budget and review the risks before you act.",
            },
          ].map((step, index) => (
            <li key={step.title} className="relative">
              <span className="absolute -left-[1.9rem] top-0.5 flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                {index + 1}
              </span>
              <p className="font-medium">{step.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Assessments — simple row */}
      <section className="mx-auto w-full max-w-5xl px-4 py-16 md:py-20">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          CALL, PUT, or WAIT
        </h2>
        <p className="mt-2 max-w-xl text-muted-foreground">
          One clear assessment per stock — with icons and labels, never color alone.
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

      {/* FAQ — text only */}
      <section className="mx-auto w-full max-w-5xl px-4 py-16 md:py-20" id="faq">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          FAQ
        </h2>
        <dl className="mt-10 space-y-8">
          <div>
            <dt className="font-medium">Is StrikeIQ a brokerage?</dt>
            <dd className="mt-2 text-sm text-muted-foreground">
              No. You execute trades independently through your own broker.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Does StrikeIQ guarantee profits?</dt>
            <dd className="mt-2 text-sm text-muted-foreground">
              No. Assessments can be wrong. Never risk money you cannot afford to lose.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Is the demo data real?</dt>
            <dd className="mt-2 text-sm text-muted-foreground">
              Demo mode uses clearly labeled simulated data so you can explore without paid APIs.
            </dd>
          </div>
        </dl>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              Options involve substantial risk. StrikeIQ does not guarantee profits or accuracy.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            <Link href="/pricing" className="hover:text-foreground">
              Pricing
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/risk-disclosure" className="hover:text-foreground">
              Risk disclosure
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
