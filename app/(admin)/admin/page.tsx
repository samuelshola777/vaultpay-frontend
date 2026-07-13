"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, Users, WalletCards, Clock3 } from "lucide-react";
import { PageHeader, StatCard, Loading, ErrorBox } from "@/components/ui";
import { apiRequest } from "@/lib/api";
import type { AdminDashboard } from "@/lib/types";
export default function Admin() {
  const [d, setD] = useState<AdminDashboard>();
  const [e, setE] = useState("");
  useEffect(() => {
    apiRequest<AdminDashboard>("/api/v1/admin/private/dashboard")
      .then((r) => setD(r.data))
      .catch((x) => setE(x.message));
  }, []);
  if (!d && !e) return <Loading label="Loading operations dashboard" />;
  return (
    <>
      <PageHeader
        title="Operations overview"
        copy="Monitor users, wallets and transaction health."
      />
      {e && <ErrorBox message={e} />}{" "}
      {d && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total users"
              value={d.totalUsers}
              icon={<Users size={18} />}
            />
            <StatCard label="Active users" value={d.activeUsers} />
            <StatCard
              label="Total wallets"
              value={d.totalWallets}
              icon={<WalletCards size={18} />}
            />
            <StatCard label="Frozen wallets" value={d.frozenWallets} />
            <StatCard
              label="All transactions"
              value={d.totalTransactions}
              icon={<CreditCard size={18} />}
            />
            <StatCard label="Completed" value={d.completedTransactions} />
            <StatCard
              label="Pending"
              value={d.pendingTransactions}
              icon={<Clock3 size={18} />}
            />
          </div>
          <div className="card mt-6">
            <h2 className="text-lg font-semibold">Operational shortcuts</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/admin/users" className="btn-secondary">
                Manage users
              </Link>
              <Link href="/admin/transactions" className="btn-secondary">
                Reconcile transactions
              </Link>
              <Link href="/admin/activity-logs" className="btn-secondary">
                Review audit trail
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
