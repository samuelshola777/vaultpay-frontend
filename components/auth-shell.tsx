import { Logo } from "@/components/logo";

export function AuthShell({
  title,
  copy,
  children,
}: {
  title: string;
  copy: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dceee9,transparent_36%)] px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <Logo />
          <h1 className="mt-8 text-3xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">{copy}</p>
        </div>
        <div className="card p-6 sm:p-8">{children}</div>
      </div>
    </main>
  );
}
