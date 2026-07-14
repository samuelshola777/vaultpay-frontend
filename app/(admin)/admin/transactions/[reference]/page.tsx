"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorBox, Loading, PageHeader, StatusBadge } from "@/components/ui";
import { apiRequest, dateTime, money } from "@/lib/api";
import type { Transaction } from "@/lib/types";

export default function AdminTransactionDetail() {
  const { reference } = useParams<{ reference: string }>();
  const [transaction, setTransaction] = useState<Transaction>();
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<Transaction>(
      `/api/v1/admin/private/transactions/${encodeURIComponent(reference)}`,
    )
      .then((response) => setTransaction(response.data))
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Transaction could not be loaded",
        ),
      );
  }, [reference]);

  if (!transaction && !error) return <Loading />;

  return (
    <>
      <PageHeader
        title="Transaction details"
        action={
          <Link className="btn-secondary" href="/admin/transactions">
            Back to transactions
          </Link>
        }
      />
      {error && <ErrorBox message={error} />}
      {transaction && (
        <div className="card max-w-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Amount</p>
              <p className="mt-2 text-3xl font-semibold">
                {money(transaction.amount, transaction.currency)}
              </p>
            </div>
            <StatusBadge status={transaction.status} />
          </div>
          <dl
            className="mt-8 grid gap-5 border-t pt-6 sm:grid-cols-2"
            style={{ borderColor: "var(--border)" }}
          >
            {[
              ["Reference", transaction.reference],
              ["Transaction ID", transaction.id],
              ["Type", transaction.type.replaceAll("_", " ")],
              ["Fee", money(transaction.fee, transaction.currency)],
              ["Created", dateTime(transaction.createdAt)],
              ["From", transaction.sourceWalletNumber || "—"],
              ["To", transaction.destinationWalletNumber || "—"],
              ["Narration", transaction.narration || "—"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs uppercase text-slate-500">{label}</dt>
                <dd className="mt-1 break-all font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  );
}
