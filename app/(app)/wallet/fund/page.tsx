"use client";
import { useState } from "react";
import { PageHeader, Field, ErrorBox } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
import type { PaymentInitialization } from "@/lib/types";
export default function Fund() {
  const [e, setE] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setBusy(true);
    setE("");
    try {
      const d = new FormData(ev.currentTarget);
      const r = await apiRequest<PaymentInitialization>(
        "/api/v1/payments/private/fund",
        {
          method: "POST",
          body: jsonBody({ amount: Number(d.get("amount")), currency: "NGN" }),
        },
      );
      window.location.assign(r.data.authorizationUrl);
    } catch (x) {
      setE(x instanceof Error ? x.message : "Funding failed");
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        title="Fund wallet"
        copy="Add money securely with Paystack."
      />
      <div className="card max-w-xl">
        <form className="space-y-5" onSubmit={submit}>
          {e && <ErrorBox message={e} />}
          <Field
            label="Amount (NGN)"
            hint="You’ll continue to Paystack to complete payment."
          >
            <input
              className="input text-lg"
              name="amount"
              type="number"
              min="100"
              step="0.01"
              placeholder="10,000"
              required
            />
          </Field>
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Preparing payment…" : "Continue to Paystack"}
          </button>
        </form>
      </div>
    </>
  );
}
