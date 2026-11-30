import { Suspense } from "react";
import { StockDetailView } from "@/components/stocks/stock-detail-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function StockPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl space-y-3">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      }
    >
      <StockPageContent params={params} />
    </Suspense>
  );
}

async function StockPageContent({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  return <StockDetailView symbol={symbol} />;
}
