import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export default function TermsPage() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-10">
      <Logo className="mb-8" />
      <h1 className="text-3xl font-semibold tracking-tight">Terms of Use</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: Nov 30, 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          StrikeIQ provides decision-support tools for educational and
          informational purposes. It is not a broker-dealer and does not execute
          trades on your behalf.
        </p>
        <p>
          Nothing on the platform is personalized investment advice unless and
          until appropriate legal review enables that feature behind an explicit
          flag. Assessments can be wrong, delayed, or incomplete.
        </p>
        <p>
          You are responsible for your own trading decisions and for complying
          with the rules of any brokerage you use.
        </p>
        <p>
          <Link href="/risk-disclosure" className="underline underline-offset-4">
            Read the risk disclosure
          </Link>
        </p>
      </div>
    </div>
  );
}
