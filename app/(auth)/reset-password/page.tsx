"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field, OtpCallout } from "@/components/ui";
import { apiRequest, browserAccountApi, getPendingCode, jsonBody, setPendingCode, type BrowserCode } from "@/lib/api";
function Form() {
  const q = useSearchParams();
  const [email, setEmail] = useState(q.get("email") ?? "");
  const browserAccount = q.get("browser") === "1" || !email || email.endsWith("@vaultpay.invalid");
  const [otp, setOtp] = useState("");
  const [displayedCode, setDisplayedCode] = useState(() => getPendingCode("reset", email));
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestCode() {
    setErr("");
    setBusy(true);
    try {
      const { data } = await apiRequest<BrowserCode | null>(
        `${browserAccountApi}/forgot-password`,
        { method: "POST", ...(email && { body: jsonBody({ email }) }) },
      );
      if (!data) {
        setErr("Open this page in the browser where you signed up.");
        return;
      }
      setEmail(data.email);
      setOtp("");
      setDisplayedCode(data.otp);
      setPendingCode("reset", data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not get a reset code.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    if (d.newPassword !== d.confirmPassword) {
      setErr("Passwords do not match");
      return;
    }
    setErr("");
    setBusy(true);
    try {
      await apiRequest(browserAccount ? `${browserAccountApi}/reset-password` : "/api/v1/users/public/reset-password", {
        method: "POST",
        body: jsonBody({
          email,
          otp,
          newPassword: d.newPassword,
          confirmPassword: d.confirmPassword,
        }),
      });
      setPendingCode("reset", null);
      setDisplayedCode("");
      setOtp("");
      setMsg("Password changed successfully.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Reset failed");
    } finally {
      setBusy(false);
    }
  }
  if (msg) {
    return (
      <div className="space-y-4">
        <p className="success-box" role="status">{msg}</p>
        <Link className="btn-primary w-full" href={`/login?email=${encodeURIComponent(email)}`}>
          Sign in
        </Link>
      </div>
    );
  }
  return (
    <form className="space-y-4" onSubmit={submit}>
      {err && <ErrorBox message={err} />}
      {email && <Field label="Email"><input className="input" value={email} readOnly /></Field>}
      {displayedCode && <OtpCallout code={displayedCode} />}
      {!displayedCode && <p className="text-sm text-slate-600">
        {browserAccount ? "Request a code to display it here." : "Enter the reset code sent to your email."}
      </p>}
      <Field label="Reset code">
        <input className="input text-center text-xl tracking-[.35em]" value={otp}
          onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      </Field>
      <Field label="New password">
        <input
          className="input"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
      </Field>
      <Field label="Confirm password">
        <input
          className="input"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
      </Field>
      <button className="btn-primary w-full" disabled={busy || !email}>Change password</button>
      {browserAccount && <button type="button" className="btn-secondary w-full" onClick={requestCode} disabled={busy}>
        {displayedCode ? "Generate a new code" : "Get reset code"}
      </button>}
    </form>
  );
}
export default function Reset() {
  return (
    <AuthShell title="Choose a new password" copy="Use at least 8 characters.">
      <Suspense fallback={<p>Loading…</p>}>
        <Form />
      </Suspense>
    </AuthShell>
  );
}
