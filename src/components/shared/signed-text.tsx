import { cn } from "@/lib/utils";
import { signedToneClass } from "@/lib/utils/format";

export function SignedText({
  value,
  children,
  className,
}: {
  value: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(signedToneClass(value), className)}>{children}</span>
  );
}
