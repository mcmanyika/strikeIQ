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

      <section className="mx-auto w-full max-w-5xl px-4 pt-8 pb-8 md:pt-12 md:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-xl"
        >
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            StrikeIQ
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl md:text-[2.75rem] md:leading-[1.1]">
            Make smarter options trading decisions.
          </h1>
          <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
            Track stocks, surface CALL and PUT setups, and read the market in
            plain English.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button render={<Link href="/register" />}>
              Get Started Free
              <ArrowRight className="size-3.5" />
            </Button>
            <Button variant="outline" render={<Link href="/login" />}>
              Explore Demo
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="mt-10 overflow-hidden rounded-lg border border-border bg-card"
        >
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <p className="text-xs text-muted-foreground">Watchlist</p>
            <p className="text-[11px] text-muted-foreground">Demo</p>
          </div>
          <ul>
            {previewRows.map((row, i) => (
              <li
                key={row.symbol}
                className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 ${
                  i < previewRows.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {row.symbol}
                    <span className="ml-1.5 font-normal text-muted-foreground">
                      {row.name}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {row.summary}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <p className="text-right text-sm tabular-nums">
                    <span className="font-semibold">
                      {formatCurrency(row.price)}
                    </span>
                    <span className="ml-1.5 text-xs text-muted-foreground">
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

      <section className="mx-auto w-full max-w-5xl px-4 pb-14">
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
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
