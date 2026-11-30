import Link from "next/link";
import { AssessmentBadge } from "@/components/signals/assessment-badge";
import { DEMO_SIGNAL_HISTORY } from "@/lib/demo/history";
import { SignedText } from "@/components/shared/signed-text";
import { formatCurrency, formatDateTime, formatPercent } from "@/lib/utils/format";
import { SIGNAL_MODEL_VERSION } from "@/config/app";

export default function HistoryPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Signal history</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Transparent demo history for model version {SIGNAL_MODEL_VERSION}.
          Directional moves are not the same as options profitability.
        </p>
      </div>

      <div className="space-y-3">
        {DEMO_SIGNAL_HISTORY.map((entry) => (
          <Link
            key={entry.id}
            href={`/stock/${entry.symbol}`}
            className="block rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/40"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{entry.symbol}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDateTime(entry.timestamp)} · Price at signal{" "}
                  {formatCurrency(entry.priceAtSignal)} · Horizon {entry.horizon}
                </p>
                <p className="mt-2 text-sm">
                  Subsequent move:{" "}
                  {entry.subsequentMovePercent == null ? (
                    "—"
                  ) : (
                    <SignedText value={entry.subsequentMovePercent}>
                      {formatPercent(entry.subsequentMovePercent)}
                    </SignedText>
                  )}
                  {entry.invalidated ? " · Invalidated" : ""}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Strategy {entry.modelVersion}
                  {entry.isDemo ? " · Demo" : ""}
                </p>
              </div>
              <AssessmentBadge assessment={entry.assessment} size="sm" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
