"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Settings,
  ShieldCheck,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Loading } from "@/components/ui";
import { useAuth } from "@/components/auth-provider";

const userNav = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/wallet", "Wallet", WalletCards],
  ["/transfer", "Send money", Send],
  ["/transactions", "Transactions", CreditCard],
  ["/beneficiaries", "Beneficiaries", Users],
  ["/notifications", "Notifications", Bell],
  ["/profile", "Profile & security", Settings],
  ["/help", "Help", CircleHelp],
] as const;
const adminNav = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/users", "Users", Users],
  ["/admin/transactions", "Transactions", CreditCard],
  ["/admin/activity-logs", "Activity logs", Activity],
] as const;

export function AppShell({
  children,
  admin = false,
}: {
  children: React.ReactNode;
  admin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    else if (
      !loading &&
      admin &&
      user &&
      !["ADMIN", "SUPER_ADMIN"].includes(user.role)
    )
      router.replace("/dashboard");
  }, [loading, user, admin, router]);
  if (loading || !user)
    return (
      <main className="mx-auto max-w-xl p-6">
        <Loading label="Opening VaultPay" />
      </main>
    );
  const nav = admin ? adminNav : userNav;
  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[280px] border-r bg-white p-5 transition-transform md:sticky md:top-0 md:h-screen md:w-auto md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center justify-between">
          <Logo href={admin ? "/admin" : "/dashboard"} />
          <button
            className="md:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>
        {admin && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <ShieldCheck size={16} />
            Administrator
          </div>
        )}
        <nav className="mt-8 space-y-1">
          {nav.map(([href, label, Icon]) => {
            const active =
              href === (admin ? "/admin" : "/dashboard")
                ? pathname === href
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${active ? "bg-[#dceee9] text-[#0d4f43]" : "text-slate-600 hover:bg-slate-50"}`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <button
          className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-rose-700 hover:bg-rose-50"
          onClick={async () => {
            await logout();
            router.replace("/login");
          }}
        >
          <LogOut size={18} />
          Sign out
        </button>
      </aside>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <div className="min-w-0">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white/90 px-4 backdrop-blur md:px-8"
          style={{ borderColor: "var(--border)" }}
        >
          <button
            className="md:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <span className="hidden text-sm text-slate-500 md:block">
            {admin ? "Operations console" : "Your money, clearly managed"}
          </span>
          <div className="text-right">
            <div className="text-sm font-semibold">
              {user.firstName} {user.lastName}
            </div>
            <div className="text-xs text-slate-500">
              {user.role.replaceAll("_", " ")}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
