"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";

export default function Register() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const form = new FormData(e.currentTarget);

    const firstName = String(form.get("firstName") ?? "").trim();
    const lastName = String(form.get("lastName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phoneNumber = String(form.get("phoneNumber") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setBusy(false);
      return;
    }

    try {
      await apiRequest("/api/v1/users/public/register", {
        method: "POST",
        body: jsonBody({
          firstName,
          lastName,
          email,
          phoneNumber,
          password,
        }),
      });

      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Registration failed",
      );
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
            <input
              className="input"
              name="firstName"
              autoComplete="given-name"
              required
            />
          </Field>

          <Field label="Last name">
            <input
              className="input"
              name="lastName"
              autoComplete="family-name"
              required
            />
          </Field>
        </div>

        <Field label="Email">
          <input
            className="input"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </Field>

        <Field label="Phone number">
          <input
            className="input"
            name="phoneNumber"
            type="tel"
            placeholder="+2348012345678"
           
            autoComplete="tel"
            required
          />
        </Field>

        <Field
          label="Password"
          hint="Use uppercase, lowercase, a number and a special character."
        >
          <div className="relative">
            <input
              className="input pr-12"
              name="password"
              type={showPassword ? "text" : "password"}
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>

        <Field label="Confirm password">
          <div className="relative">
            <input
              className="input pr-12"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
              onClick={() => setShowConfirmPassword((current) => !current)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </Field>

        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </button>

        <Link className="btn-secondary w-full" href="/demo-otp?flow=signup">
          Try the signup OTP demo
        </Link>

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
