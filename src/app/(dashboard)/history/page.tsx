import { EmptyState } from "@/components/shared/empty-state";
import { SIGNAL_MODEL_VERSION } from "@/config/app";

export default function HistoryPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Signal history</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Model version {SIGNAL_MODEL_VERSION}. Logged assessments will appear
          here once history persistence is enabled.
        </p>
      </div>

      <EmptyState
        title="No signal history yet"
        description="As you review live assessments, history will be stored here for transparency. Demo history has been removed."
      />
    </div>
  );
}
