import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
        <Logo />
        <nav className="flex items-center gap-3">
          <Link href="/login" className="btn-secondary">
            Sign in
          </Link>
          <Link href="/register" className="btn-primary hidden sm:inline-flex">
            Create account
          </Link>
        </nav>
      </header>
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="badge">
            <BadgeCheck size={14} />
            Built for everyday payments
          </span>
          <h1 className="mt-6 max-w-2xl text-5xl font-semibold leading-[1.05] tracking-[-.045em] md:text-7xl">
            Money movement that feels{" "}
            <span className="text-[#0d4f43]">effortless.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Fund your wallet, send money instantly, withdraw to Nigerian banks,
            and keep every transaction in view.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/register" className="btn-primary">
              Open free account <ArrowRight size={17} />
            </Link>
            <Link href="/login" className="btn-secondary">
              Go to dashboard
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-3 text-sm text-slate-500">
            <span>Secure by design</span>
            <span>Clear activity</span>
            <span>NGN payments</span>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-10 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="relative rounded-[2rem] bg-[#0d4f43] p-6 text-white shadow-2xl md:p-9">
            <p className="text-sm text-emerald-100">Available balance</p>
            <p className="mt-3 text-4xl font-semibold">₦485,250.00</p>
            <div className="mt-10 grid grid-cols-3 gap-3">
              {[
                [Zap, "Instant", "Transfer"],
                [Building2, "Any bank", "Withdraw"],
                [ShieldCheck, "Protected", "Account"],
              ].map(([Icon, a, b]) => (
                <div key={String(a)} className="rounded-2xl bg-white/10 p-4">
                  <Icon size={20} />
                  <p className="mt-5 text-sm font-semibold">{String(a)}</p>
                  <p className="text-xs text-emerald-100">{String(b)}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-white p-5 text-[#10231f]">
              <div className="flex justify-between text-sm">
                <span>Wallet funded</span>
                <b className="text-emerald-700">+ ₦50,000</b>
              </div>
              <div className="mt-4 flex justify-between text-sm">
                <span>Transfer to Grace</span>
                <b>− ₦12,500</b>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
