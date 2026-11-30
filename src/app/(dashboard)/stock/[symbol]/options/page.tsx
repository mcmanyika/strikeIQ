import { OptionsFinder } from "@/components/options/options-finder";
import { PnLCalculator } from "@/components/options/pnl-calculator";
import type { OptionType } from "@/types";

export default async function OptionsPage({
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
    <div className="space-y-6">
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
