"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";

function VerificationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [verificationCode, setVerificationCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\d{6}$/.test(verificationCode)) {
      setError("Enter a valid 6-digit verification code.");
      return;
    }

    setVerifying(true);
    setError("");
    setMessage("");

    try {
      await apiRequest("/api/v1/users/public/verify-email", {
        method: "POST",
        body: jsonBody({
          email: normalizedEmail,
          otp: verificationCode,
        }),
      });

      router.replace(
        `/login?verified=true&email=${encodeURIComponent(normalizedEmail)}`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Verification failed";

      // An already verified user should be allowed to continue to login.
      if (errorMessage.toLowerCase().includes("already verified")) {
        router.replace(
          `/login?verified=true&email=${encodeURIComponent(normalizedEmail)}`,
        );
        return;
      }

      setError(errorMessage);
    } finally {
      setVerifying(false);
    }
  }

  async function resendVerificationCode() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Enter your email address.");
      return;
    }

    setResending(true);
    setError("");
    setMessage("");

    try {
      await apiRequest("/api/v1/users/public/resend-verification", {
        method: "POST",
        body: jsonBody({
          email: normalizedEmail,
        }),
      });

      setVerificationCode("");
      setMessage("A new verification code has been sent.");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Could not resend verification code";

      if (errorMessage.toLowerCase().includes("already verified")) {
        router.replace(
          `/login?verified=true&email=${encodeURIComponent(normalizedEmail)}`,
        );
        return;
      }

      setError(errorMessage);
    } finally {
      setResending(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      {error && <ErrorBox message={error} />}

      {message && (
        <div className="success-box" role="status">
          {message}
        </div>
      )}

      <Field label="Email">
        <input
          className="input"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </Field>

      <Field label="6-digit verification code">
        <input
          className="input text-center text-xl tracking-[.35em]"
          type="text"
          name="verificationCode"
          value={verificationCode}
          onChange={(event) =>
            setVerificationCode(
              event.target.value.replace(/\D/g, "").slice(0, 6),
            )
          }
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="000000"
          required
        />
      </Field>

      <button
        type="submit"
        className="btn-primary w-full"
        disabled={verifying || resending}
      >
        {verifying ? "Verifying…" : "Verify email"}
      </button>

      <button
        type="button"
        className="btn-secondary w-full"
        onClick={resendVerificationCode}
        disabled={verifying || resending}
      >
        {resending ? "Sending…" : "Resend code"}
      </button>

      <p className="text-center text-sm">
        <Link href="/login" className="font-semibold text-[#0d4f43]">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify your email"
      copy="Enter the code we sent to your inbox."
    >
      <Suspense fallback={<p className="text-center">Loading…</p>}>
        <VerificationForm />
      </Suspense>
    </AuthShell>
  );
}