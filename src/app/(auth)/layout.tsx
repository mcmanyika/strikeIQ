import { Logo } from "@/components/shared/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-dvh bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(22,163,74,0.1),_transparent_50%)]" />
      <div className="mx-auto flex w-full max-w-md flex-col px-4 py-8">
        <Logo className="mb-8 justify-center" />
        {children}
      </div>
    </div>
  );
}
