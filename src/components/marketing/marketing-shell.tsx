import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export function MarketingHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-5">
      <Logo />
      <nav className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
        <Button variant="ghost" render={<Link href="/how-it-works" />}>
          How it works
        </Button>
        <Button variant="ghost" render={<Link href="/faq" />}>
          FAQ
        </Button>
        <Button variant="ghost" render={<Link href="/pricing" />}>
          Pricing
        </Button>
        <Button variant="ghost" render={<Link href="/login" />}>
          Log in
        </Button>
        <Button render={<Link href="/register" />}>Get Started Free</Button>
      </nav>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Options involve substantial risk. StrikeIQ does not guarantee profits
            or accuracy.
          </p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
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
