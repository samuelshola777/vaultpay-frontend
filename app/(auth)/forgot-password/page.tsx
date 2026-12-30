"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, browserAccountApi, jsonBody, setPendingCode, type BrowserCode } from "@/lib/api";
export default function Forgot() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    setSentTo("");
    setBusy(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data } = await apiRequest<BrowserCode | null>(`${browserAccountApi}/forgot-password`, {
        method: "POST",
        ...(normalizedEmail && { body: jsonBody({ email: normalizedEmail }) }),
      });
      if (!data) {
        await apiRequest("/api/v1/users/public/forgot-password", {
          method: "POST", body: jsonBody({ email: normalizedEmail }),
        });
        setSentTo(normalizedEmail);
        return;
      }
      setPendingCode("reset", data);
      router.push(`/reset-password?email=${encodeURIComponent(data.email)}&browser=1`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title="Reset your password"
      copy="Get a reset code for the account you created in this browser."
    >
      <form className="space-y-5" onSubmit={submit}>
        {err && <ErrorBox message={err} />}
        <Field label="Email (optional)" hint="Leave blank to reset the account created in this browser.">
          <input className="input" type="email" autoComplete="email" maxLength={190} value={email}
            onChange={(event) => setEmail(event.target.value)} />
        </Field>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Getting code…" : "Get reset code"}
        </button>
        {sentTo && (
          <>
            <p className="success-box" role="status">If the account exists, check your inbox for a reset code.</p>
            <Link className="btn-secondary w-full" href={`/reset-password?email=${encodeURIComponent(sentTo)}`}>
              Enter reset code
            </Link>
          </>
        )}
        <p className="text-center text-sm">
          <Link href="/login" className="text-[#0d4f43]">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
