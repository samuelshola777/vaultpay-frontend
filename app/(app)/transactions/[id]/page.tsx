"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader, Loading, ErrorBox, StatusBadge } from "@/components/ui";
import { apiRequest, dateTime, money } from "@/lib/api";
import type { Transaction } from "@/lib/types";
export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const [t, setT] = useState<Transaction>();
  const [e, setE] = useState("");
  useEffect(() => {
    apiRequest<Transaction>(`/api/v1/transactions/private/${id}`)
      .then((r) => setT(r.data))
      .catch((x) => setE(x.message));
  }, [id]);
  if (!t && !e) return <Loading />;
  return (
    <>
      <PageHeader
        title="Transaction details"
        action={
          <Link className="btn-secondary" href="/transactions">
            Back
          </Link>
        }
      />
      {e && <ErrorBox message={e} />}{" "}
      {t && (
        <div className="card max-w-2xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Amount</p>
              <p className="mt-2 text-3xl font-semibold">
                {money(t.amount, t.currency)}
              </p>
            </div>
            <StatusBadge status={t.status} />
          </div>
          <dl
            className="mt-8 grid gap-5 border-t pt-6 sm:grid-cols-2"
            style={{ borderColor: "var(--border)" }}
          >
            {[
              ["Reference", t.reference],
              ["Type", t.type.replaceAll("_", " ")],
              ["Fee", money(t.fee, t.currency)],
              ["Created", dateTime(t.createdAt)],
              ["From", t.sourceWalletNumber || "—"],
              ["To", t.destinationWalletNumber || "—"],
              ["Narration", t.narration || "—"],
            ].map(([a, b]) => (
              <div key={a}>
                <dt className="text-xs uppercase text-slate-500">{a}</dt>
                <dd className="mt-1 break-all font-medium">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  );
}
