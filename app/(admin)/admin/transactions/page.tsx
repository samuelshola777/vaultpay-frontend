"use client";
import { useEffect, useState } from "react";
import { PageHeader, Field, Loading, ErrorBox } from "@/components/ui";
import { TransactionTable } from "@/components/transaction-table";
import { apiRequest } from "@/lib/api";
import type { PageResponse, Transaction } from "@/lib/types";

type TransactionFilter = "ALL" | Transaction["type"];

export default function AdminTransactions() {
  const [page, setPage] = useState(1);
  const [d, setD] = useState<PageResponse<Transaction>>();
  const [e, setE] = useState("");
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState<TransactionFilter>("ALL");
  useEffect(() => {
    apiRequest<PageResponse<Transaction>>(
      `/api/v1/admin/private/transactions?page=${page}&size=20`,
    )
      .then((r) => setD(r.data))
      .catch((x) => setE(x.message));
  }, [page]);
  async function reconcile(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const type = f.get("type");
    const ref = f.get("reference");
    setE("");
    try {
      await apiRequest(
        `/api/v1/admin/private/reconciliation/${type}/${encodeURIComponent(String(ref))}`,
        { method: "POST" },
      );
      setMsg(`${type} reconciliation completed for ${ref}.`);
    } catch (x) {
      setE(x instanceof Error ? x.message : "Reconciliation failed");
    }
  }
  return (
    <>
      <PageHeader
        title="Transactions"
        copy="Review platform activity and reconcile provider events."
      />
      {e && (
        <div className="mb-4">
          <ErrorBox message={e} />
        </div>
      )}
      {msg && <div className="success-box mb-4">{msg}</div>}
      <form
        className="card mb-5 grid gap-4 md:grid-cols-[1fr_180px_auto] md:items-end"
        onSubmit={reconcile}
      >
        <Field label="Provider reference">
          <input className="input" name="reference" required />
        </Field>
        <Field label="Reconciliation flow">
          <select className="input" name="type">
            <option value="funding">Funding</option>
            <option value="withdrawal">Withdrawal</option>
          </select>
        </Field>
        <button className="btn-primary">Reconcile</button>
      </form>
      <div className="mb-4 flex justify-end">
        <div className="w-full sm:w-64">
          <Field label="Filter transactions">
            <select
              className="input"
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value as TransactionFilter);
                setPage(1);
              }}
            >
              <option value="ALL">All transactions</option>
              <option value="WALLET_FUNDING">Funding</option>
              <option value="BANK_WITHDRAWAL">Withdrawal</option>
              <option value="WALLET_TRANSFER">Wallet transfer</option>
            </select>
          </Field>
        </div>
      </div>
      {!d ? (
        <Loading />
      ) : (
        <>
          <TransactionTable
            items={
              filter === "ALL"
                ? d.content
                : d.content.filter((transaction) => transaction.type === filter)
            }
            admin
          />
          <div className="mt-5 flex justify-between">
            <button
              className="btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((x) => x - 1)}
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {Math.max(d.totalPages, 1)}
            </span>
            <button
              className="btn-secondary"
              disabled={d.last}
              onClick={() => setPage((x) => x + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </>
  );
}
