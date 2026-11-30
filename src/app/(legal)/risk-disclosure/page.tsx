import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export default function RiskDisclosurePage() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-10">
      <Logo className="mb-8" />
      <h1 className="text-3xl font-semibold tracking-tight">
        Options Risk Disclosure
      </h1>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Options trading involves substantial risk of loss and is not suitable
          for all investors. Purchased options can expire worthless, resulting
          in a 100% loss of the premium paid (plus fees).
        </p>
        <p>
          StrikeIQ does not guarantee profits, accuracy, or that any CALL, PUT,
          or WAIT assessment will be profitable or correct. Setup strength scores
          are experimental research outputs — not probabilities of profit.
        </p>
        <p>
          Paper trading results are simulated and must not be represented as
          actual investment returns. Past signal history does not predict future
          results.
        </p>
        <p>
          Before trading options, read the Characteristics and Risks of
          Standardized Options (ODD) available from your brokerage or the Options
          Clearing Corporation.
        </p>
        <p>
          <Link href="/" className="underline underline-offset-4">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
