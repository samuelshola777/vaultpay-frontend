"use client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  PageHeader,
  Loading,
  ErrorBox,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { apiRequest, money } from "@/lib/api";
import type { Wallet } from "@/lib/types";
export default function WalletPage() {
  const [w, setW] = useState<Wallet>();
  const [e, setE] = useState("");
  useEffect(() => {
    apiRequest<Wallet>("/api/v1/wallets/private/me")
      .then((r) => setW(r.data))
      .catch((x) => setE(x.message));
  }, []);
  if (!w && !e) return <Loading label="Loading wallet" />;
  const b = w?.balances?.[0];
  return (
    <>
      <PageHeader
        title="Your wallet"
        copy="View balances and manage how money moves."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/wallet/fund" className="btn-primary wallet-fund-button">
              <Plus size={18} aria-hidden="true" />
              Fund wallet
            </Link>
            <Link href="/withdraw" className="btn-secondary">
              Withdraw
            </Link>
          </div>
        }
      />
      {e && <ErrorBox message={e} />}
      <div className="card bg-[#0d4f43] text-white">
        <p className="text-sm text-emerald-100">NGN wallet</p>
        <p className="mt-3 text-4xl font-semibold">
          {money(b?.availableBalance || 0)}
        </p>
        <div className="mt-8 flex items-center justify-between">
          <span className="text-sm">{w?.walletNumber}</span>
          {w && <StatusBadge status={w.status} />}
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Available" value={money(b?.availableBalance || 0)} />
        <StatCard label="On hold" value={money(b?.heldBalance || 0)} />
        <StatCard label="Total" value={money(b?.totalBalance || 0)} />
      </div>
    </>
  );
}
