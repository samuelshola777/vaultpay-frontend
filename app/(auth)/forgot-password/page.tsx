"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
export default function Forgot() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      await apiRequest("/api/v1/users/public/forgot-password", {
        method: "POST",
        body: jsonBody({ email }),
      });
      setMsg("Reset instructions have been sent. Check your inbox.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed");
    }
  }
  return (
    <AuthShell
      title="Reset your password"
      copy="We’ll send a reset code to your email."
    >
      <form className="space-y-5" onSubmit={submit}>
        {err && <ErrorBox message={err} />}{" "}
        {msg && <div className="success-box">{msg}</div>}
        <Field label="Email">
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <button className="btn-primary w-full">Send reset code</button>
        <Link className="btn-secondary w-full" href="/demo-otp?flow=password-reset">
          Try the password reset OTP demo
        </Link>
        {msg && (
          <Link
            className="btn-secondary w-full"
            href={`/reset-password?email=${encodeURIComponent(email)}`}
          >
            Enter reset code
          </Link>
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
