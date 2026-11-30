import { Suspense } from "react";
import { OptionsFinder } from "@/components/options/options-finder";
import { PnLCalculator } from "@/components/options/pnl-calculator";
import { Skeleton } from "@/components/ui/skeleton";
import type { OptionType } from "@/types";

export default function OptionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ symbol: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl space-y-3">
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      }
    >
      <OptionsPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function OptionsPageContent({
  params,
  searchParams,
}: {
  params: Promise<{ symbol: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { symbol } = await params;
  const sp = await searchParams;
  const typeRaw = typeof sp.type === "string" ? sp.type.toUpperCase() : "CALL";
  const type: OptionType = typeRaw === "PUT" ? "PUT" : "CALL";
  const showCalc = sp.calc === "1" || sp.calc === "true";
  const strike = typeof sp.strike === "string" ? Number(sp.strike) : undefined;
  const premium =
    typeof sp.premium === "string" ? Number(sp.premium) : undefined;

  return (
    <div className="space-y-4">
      <OptionsFinder symbol={symbol} initialType={type} />
      {showCalc ? (
        <PnLCalculator
          symbol={symbol}
          initialType={type}
          initialStrike={Number.isFinite(strike) ? strike : undefined}
          initialPremium={Number.isFinite(premium) ? premium : undefined}
        />
      ) : (
        <PnLCalculator symbol={symbol} initialType={type} />
      )}
    </div>
  );
}
