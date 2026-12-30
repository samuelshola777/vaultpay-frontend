"use client";
import { useState } from "react";
import { PageHeader, Field, ErrorBox } from "@/components/ui";
import { apiRequest, idempotencyKey, jsonBody, money } from "@/lib/api";
import type { Transaction } from "@/lib/types";
export default function Transfer() {
  const [e, setE] = useState("");
  const [result, setResult] = useState<Transaction>();
  const [busy, setBusy] = useState(false);
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setBusy(true);
    setE("");
    const form = ev.currentTarget;
    const d = new FormData(form);
    try {
      const r = await apiRequest<Transaction>(
        "/api/v1/transfers/private/wallet",
        {
          method: "POST",
          headers: { "Idempotency-Key": idempotencyKey() },
          body: jsonBody({
            destinationWalletNumber: d.get("walletNumber"),
            amount: Number(d.get("amount")),
            currency: "NGN",
            narration: d.get("narration"),
            pin: d.get("pin"),
          }),
        },
      );
      setResult(r.data);
      form.reset();
    } catch (x) {
      setE(x instanceof Error ? x.message : "Transfer failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        title="Send money"
        copy="Transfer instantly to another VaultPay wallet."
      />
      <div className="card max-w-xl">
        {result ? (
          <div className="success-box mb-5">
            Transfer {result.reference} was created for {money(result.amount)}.
          </div>
        ) : null}
        <form className="space-y-5" onSubmit={submit}>
          {e && <ErrorBox message={e} />}
          <Field label="Recipient wallet number">
            <input className="input" name="walletNumber" required />
          </Field>
          <Field label="Amount (NGN)">
            <input
              className="input"
              name="amount"
              type="number"
              min="1"
              step="0.01"
              required
            />
          </Field>
          <Field label="Narration">
            <input className="input" name="narration" maxLength={100} />
          </Field>
          <Field label="4-digit wallet PIN">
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
            {busy ? "Sending…" : "Send money"}
          </button>
        </form>
      </div>
    </>
  );
}
