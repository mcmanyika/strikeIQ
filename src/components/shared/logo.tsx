import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
  showWordmark = true,
}: {
  className?: string;
  href?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-1.5 font-semibold tracking-tight", className)}
    >
      <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-background">
        <svg
          viewBox="0 0 24 24"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden
        >
          <path d="M4 16 L10 8 L14 12 L20 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 4 H20 V8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {showWordmark ? <span className="text-sm">StrikeIQ</span> : null}
    </Link>
  );
}
