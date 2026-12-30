"use client";
import Link from "next/link";
import {
  Plus,
  ArrowUpRight,
  Eye,
  EyeOff,
  WalletCards,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeader, StatCard, Loading, ErrorBox } from "@/components/ui";
import { TransactionTable } from "@/components/transaction-table";
import { apiRequest, money } from "@/lib/api";
import type { PageResponse, Transaction, Wallet } from "@/lib/types";
import { useAuth } from "@/components/auth-provider";
export default function Dashboard() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet>();
  const [tx, setTx] = useState<Transaction[]>([]);
  const [hide, setHide] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      apiRequest<Wallet>("/api/v1/wallets/private/me"),
        apiRequest<PageResponse<Transaction>>(
          "/api/v1/transactions/private?page=1&size=5",
        ),
    ])
      .then(([w, t]) => {
        setWallet(w.data);
        setTx(t.data.content);
      })
      .catch((e) => setError(e.message));
  }, []);
  if (!wallet && !error) return <Loading label="Loading your dashboard" />;
  const b = wallet?.balances?.find((x) => x.currency === "NGN");
  return (
    <>
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, ${user?.firstName}`}
        copy="Here’s what’s happening with your wallet."
      />
      {error && <ErrorBox message={error} />}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl bg-[#0d4f43] p-6 text-white shadow-xl md:p-8">
          <div className="flex items-center justify-between">
            <p className="text-sm text-emerald-100">Available balance</p>
            <button aria-label="Toggle balance" onClick={() => setHide(!hide)}>
              {hide ? <Eye size={19} /> : <EyeOff size={19} />}
            </button>
          </div>
          <p className="mt-4 text-4xl font-semibold">
            {hide ? "₦ ••••••" : money(b?.availableBalance || 0)}
          </p>
          <p className="mt-2 text-xs text-emerald-100">
            Wallet {wallet?.walletNumber}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/wallet/fund"
              className="btn-secondary border-0 bg-white text-[#0d4f43]! hover:bg-[#dceee9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Plus size={18} aria-hidden="true" />
              Fund wallet
            </Link>
            <Link
              href="/transfer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-5 text-sm font-semibold hover:bg-white/20"
            >
              <ArrowUpRight size={17} />
              Send money
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Held balance" value={money(b?.heldBalance || 0)} />
          <StatCard label="Total balance" value={money(b?.totalBalance || 0)} />
          <div className="col-span-2">
            <StatCard
              label="Wallet status"
              value={wallet?.status || "—"}
              icon={<WalletCards size={18} />}
            />
          </div>
        </div>
      </section>
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent transactions</h2>
        <Link
          href="/transactions"
          className="text-sm font-semibold text-[#0d4f43]"
        >
          View all
        </Link>
      </div>
      <div className="mt-4">
        <TransactionTable items={tx} />
      </div>
    </>
  );
}
