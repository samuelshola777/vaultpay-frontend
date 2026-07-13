"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
function Form() {
  const q = useSearchParams();
  const [email, setEmail] = useState(q.get("email") || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/users/public/verify-email", {
        method: "POST",
        body: jsonBody({
          email,
            otp: String(
              new FormData(e.currentTarget).get("verificationCode"),
          ),
        }),
      });
      setMessage("Email verified. You can now sign in.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed");
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    setError("");
    try {
      await apiRequest("/api/v1/users/public/resend-verification", {
        method: "POST",
        body: jsonBody({ email }),
      });
      setMessage("A new code has been sent.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not resend code");
    }
  }
  return (
    <form className="space-y-5" onSubmit={submit}>
      {error && <ErrorBox message={error} />}{" "}
      {message && <div className="success-box">{message}</div>}
      <Field label="Email">
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </Field>
      <Field label="6-digit verification code">
        <input
          className="input text-center text-xl tracking-[.35em]"
          name="verificationCode"
          inputMode="numeric"
          maxLength={6}
          required
        />
      </Field>
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? "Verifying…" : "Verify email"}
      </button>
      <button type="button" className="btn-secondary w-full" onClick={resend}>
        Resend code
      </button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-[#0d4f43]">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
export default function Verify() {
  return (
    <AuthShell
      title="Verify your email"
      copy="Enter the code we sent to your inbox."
    >
      <Suspense fallback={<p>Loading…</p>}>
        <Form />
      </Suspense>
    </AuthShell>
  );
}
