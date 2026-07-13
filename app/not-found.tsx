import Link from "next/link";
import { Logo } from "@/components/logo";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <Logo />
        <p className="mt-10 text-7xl font-semibold text-[#0d4f43]">404</p>
        <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-slate-500">
          The page you requested does not exist.
        </p>
        <Link href="/" className="btn-primary mt-6">
          Return home
        </Link>
      </div>
    </main>
  );
}
