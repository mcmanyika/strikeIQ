import { cn } from "@/lib/utils";

export function StockAvatar({
  symbol,
  size = "md",
  className,
}: {
  symbol: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "size-7 text-[10px]",
    md: "size-8 text-[10px]",
    lg: "size-9 text-xs",
  };

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md border border-border bg-muted font-semibold tracking-wide text-foreground",
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {symbol.slice(0, 2)}
    </div>
  );
}
