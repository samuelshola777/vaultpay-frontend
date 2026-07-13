"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, Field, ErrorBox } from "@/components/ui";
import { apiRequest, idempotencyKey, jsonBody, money } from "@/lib/api";
import type { Beneficiary, Withdrawal } from "@/lib/types";
export default function Withdraw() {
  const [list, setList] = useState<Beneficiary[]>([]);
  const [e, setE] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    apiRequest<Beneficiary[]>("/api/v1/beneficiaries/private")
      .then((r) => setList(r.data))
      .catch((x) => setE(x.message));
  }, []);
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setBusy(true);
    setE("");
    const d = new FormData(ev.currentTarget);
    try {
      const r = await apiRequest<Withdrawal>("/api/v1/withdrawals/private", {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey() },
        body: jsonBody({
          beneficiaryId: d.get("beneficiaryId"),
          amount: Number(d.get("amount")),
          currency: "NGN",
          pin: d.get("pin"),
          narration: d.get("narration"),
        }),
      });
      setMsg(
        `Withdrawal ${r.data.reference} created for ${money(r.data.amount)}.`,
      );
    } catch (x) {
      setE(x instanceof Error ? x.message : "Withdrawal failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        title="Withdraw to bank"
        copy="Move money from your wallet to a saved bank account."
      />
      <div className="card max-w-xl">
        {e && <ErrorBox message={e} />}{" "}
        {msg && <div className="success-box mb-5">{msg}</div>}
        {!list.length ? (
          <div className="text-sm text-slate-500">
            No beneficiary yet.{" "}
            <Link
              className="font-semibold text-[#0d4f43]"
              href="/beneficiaries"
            >
              Add one first
            </Link>
            .
          </div>
        ) : (
          <form className="space-y-5" onSubmit={submit}>
            <Field label="Beneficiary">
              <select className="input" name="beneficiaryId" required>
                <option value="">Choose an account</option>
                {list.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.accountName} · {b.bankName} · {b.accountNumber}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount (NGN)">
              <input
                className="input"
                name="amount"
                type="number"
                min="100"
                step="0.01"
                required
              />
            </Field>
            <Field label="Narration">
              <input className="input" name="narration" maxLength={160} />
            </Field>
            <Field label="Wallet PIN">
              <input
                className="input"
                name="pin"
                type="password"
                inputMode="numeric"
                minLength={4}
                maxLength={4}
                required
              />
            </Field>
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? "Submitting…" : "Withdraw"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
