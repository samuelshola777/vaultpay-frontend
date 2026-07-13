"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader, Field, ErrorBox } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
import type { Wallet } from "@/lib/types";
export default function Security() {
  const [w, setW] = useState<Wallet>();
  const [e, setE] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    apiRequest<Wallet>("/api/v1/wallets/private/me")
      .then((r) => setW(r.data))
      .catch((x) => setE(x.message));
  }, []);
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setE("");
    setMsg("");
    const d = Object.fromEntries(new FormData(ev.currentTarget));
    try {
      if (w?.pinSet)
        await apiRequest("/api/v1/wallets/private/pin", {
          method: "PUT",
          body: jsonBody({
            currentPin: d.currentPin,
            newPin: d.newPin,
            confirmNewPin: d.confirmNewPin,
          }),
        });
      else
        await apiRequest("/api/v1/wallets/private/pin", {
          method: "POST",
          body: jsonBody({ pin: d.newPin, confirmPin: d.confirmNewPin }),
        });
      setMsg(
        w?.pinSet
          ? "PIN changed successfully."
          : "Wallet PIN created successfully.",
      );
      setW((x) => (x ? { ...x, pinSet: true } : x));
      ev.currentTarget.reset();
    } catch (x) {
      setE(x instanceof Error ? x.message : "Update failed");
    }
  }
  return (
    <>
      <PageHeader
        title="Security"
        copy="Protect payments with a private wallet PIN."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <form className="card space-y-5" onSubmit={submit}>
          <h2 className="text-lg font-semibold">
            {w?.pinSet ? "Change wallet PIN" : "Create wallet PIN"}
          </h2>
          {e && <ErrorBox message={e} />}{" "}
          {msg && <div className="success-box">{msg}</div>}
          {w?.pinSet && (
            <Field label="Current PIN">
              <input
                className="input"
                name="currentPin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
              />
            </Field>
          )}
          <Field label="New 4-digit PIN">
            <input
              className="input"
              name="newPin"
              type="password"
              inputMode="numeric"
              minLength={4}
              maxLength={4}
              required
            />
          </Field>
          <Field label="Confirm new PIN">
            <input
              className="input"
              name="confirmNewPin"
              type="password"
              inputMode="numeric"
              minLength={4}
              maxLength={4}
              required
            />
          </Field>
          <button className="btn-primary w-full">
            {w?.pinSet ? "Change PIN" : "Create PIN"}
          </button>
        </form>
        <div className="card">
          <h2 className="text-lg font-semibold">Account password</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            If you believe your password is compromised, request a secure reset
            code through your registered email.
          </p>
          <Link className="btn-secondary mt-6" href="/forgot-password">
            Reset password
          </Link>
        </div>
      </div>
    </>
  );
}
