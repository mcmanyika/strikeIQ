import { Suspense } from "react";
import { DiscoverView } from "@/components/stocks/discover-view";

function DiscoverFallback() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-3">
      <div className="h-6 w-32 animate-pulse rounded bg-muted" />
      <div className="h-9 animate-pulse rounded-lg border border-border bg-card" />
      <div className="space-y-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-14 animate-pulse rounded-lg border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<DiscoverFallback />}>
      <DiscoverView />
    </Suspense>
  );
}
