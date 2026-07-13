"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
function Form() {
  const q = useSearchParams();
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    if (d.newPassword !== d.confirmPassword) {
      setErr("Passwords do not match");
      return;
    }
    try {
      await apiRequest("/api/v1/users/public/reset-password", {
        method: "POST",
        body: jsonBody({
          email: d.email,
          otp: d.resetCode,
          newPassword: d.newPassword,
          confirmPassword: d.confirmPassword,
        }),
      });
      setMsg("Password changed successfully.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Reset failed");
    }
  }
  return (
    <form className="space-y-4" onSubmit={submit}>
      {err && <ErrorBox message={err} />}{" "}
      {msg && <div className="success-box">{msg}</div>}
      <Field label="Email">
        <input
          className="input"
          name="email"
          type="email"
          defaultValue={q.get("email") || ""}
          required
        />
      </Field>
      <Field label="Reset code">
        <input className="input" name="resetCode" required />
      </Field>
      <Field label="New password">
        <input
          className="input"
          name="newPassword"
          type="password"
          minLength={8}
          required
        />
      </Field>
      <Field label="Confirm password">
        <input
          className="input"
          name="confirmPassword"
          type="password"
          required
        />
      </Field>
      <button className="btn-primary w-full">Change password</button>
      {msg && (
        <Link className="btn-secondary w-full" href="/login">
          Sign in
        </Link>
      )}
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
