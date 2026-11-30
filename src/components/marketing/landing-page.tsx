"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  MarketingFooter,
  MarketingHeader,
} from "@/components/marketing/marketing-shell";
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
      <MarketingHeader />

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

      <section className="mx-auto w-full max-w-5xl px-4 pb-20">
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link href="/how-it-works" className="hover:text-foreground">
            How it works
          </Link>
          <span aria-hidden>·</span>
          <Link href="/faq" className="hover:text-foreground">
            FAQ
          </Link>
          <span aria-hidden>·</span>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
