"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
export default function Register() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget));
    if (d.password !== d.confirmPassword) {
      setError("Passwords do not match");
      setBusy(false);
      return;
    }
    try {
      await apiRequest("/api/v1/users/public/register", {
        method: "POST",
        body: jsonBody({
          firstName: d.firstName,
          lastName: d.lastName,
          email: d.email,
          phoneNumber: d.phoneNumber,
          password: d.password,
        }),
      });
      router.push(`/verify-email?email=${encodeURIComponent(String(d.email))}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title="Create your account"
      copy="Start sending and receiving money in minutes."
    >
      <form className="space-y-4" onSubmit={submit}>
        {error && <ErrorBox message={error} />}
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name">
            <input className="input" name="firstName" required />
          </Field>
          <Field label="Last name">
            <input className="input" name="lastName" required />
          </Field>
        </div>
        <Field label="Email">
          <input className="input" name="email" type="email" required />
        </Field>
        <Field label="Phone number">
          <input
            className="input"
            name="phoneNumber"
            type="tel"
            placeholder="+2348012345678"
            required
          />
        </Field>
        <Field label="Password">
          <input
            className="input"
            name="password"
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
            minLength={8}
            required
          />
        </Field>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </button>
        <p className="text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link className="font-semibold text-[#0d4f43]" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
