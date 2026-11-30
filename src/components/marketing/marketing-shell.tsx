import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export function MarketingHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
      <Logo />
      <nav className="flex flex-wrap items-center justify-end gap-0.5 sm:gap-1">
        <Button size="sm" variant="ghost" render={<Link href="/how-it-works" />}>
          How it works
        </Button>
        <Button size="sm" variant="ghost" render={<Link href="/faq" />}>
          FAQ
        </Button>
        <Button size="sm" variant="ghost" render={<Link href="/pricing" />}>
          Pricing
        </Button>
        <Button size="sm" variant="ghost" render={<Link href="/login" />}>
          Log in
        </Button>
        <Button size="sm" render={<Link href="/register" />}>
          Get Started
        </Button>
      </nav>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Logo />
          <p className="mt-2 max-w-sm text-xs text-muted-foreground">
            Options involve substantial risk. StrikeIQ does not guarantee profits
            or accuracy.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <Link href="/how-it-works" className="hover:text-foreground">
            How it works
          </Link>
          <Link href="/faq" className="hover:text-foreground">
            FAQ
          </Link>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <Link href="/risk-disclosure" className="hover:text-foreground">
            Risk disclosure
          </Link>
        </div>
      </div>
    </footer>
  );
}
