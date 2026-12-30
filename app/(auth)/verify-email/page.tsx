"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field, OtpCallout } from "@/components/ui";
import { apiRequest, browserAccountApi, getPendingCode, jsonBody, setPendingCode, type BrowserCode } from "@/lib/api";

function VerificationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const browserAccount = searchParams.get("browser") === "1" || email.endsWith("@vaultpay.invalid") || !email;
  const [displayedCode, setDisplayedCode] = useState(() => getPendingCode("signup", email));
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
      await apiRequest(browserAccount ? `${browserAccountApi}/verify-email` : "/api/v1/users/public/verify-email", {
        method: "POST",
        body: jsonBody({
          email: normalizedEmail,
          otp: verificationCode,
        }),
      });

      setPendingCode("signup", null);
      setDisplayedCode("");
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

    setResending(true);
    setError("");
    setMessage("");

    try {
      if (browserAccount) {
        const { data } = await apiRequest<BrowserCode>(
          `${browserAccountApi}/resend-verification`, { method: "POST" },
        );
        setEmail(data.email);
        setDisplayedCode(data.otp);
        setPendingCode("signup", data);
      } else {
        await apiRequest("/api/v1/users/public/resend-verification", {
          method: "POST", body: jsonBody({ email: normalizedEmail }),
        });
        setMessage("A new verification code has been sent.");
      }

      setVerificationCode("");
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
          readOnly={browserAccount}
          autoComplete="email"
          required
        />
      </Field>

      {displayedCode && <OtpCallout code={displayedCode} />}
      {browserAccount && !displayedCode && (
        <p className="text-sm text-slate-600">Request a new code to display it here.</p>
      )}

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
        {resending ? "Getting code…" : browserAccount ? "Generate a new code" : "Resend code"}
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
      title="Verify your account"
      copy="Enter the six-digit code to continue."
    >
      <Suspense fallback={<p className="text-center">Loading…</p>}>
        <VerificationForm />
      </Suspense>
    </AuthShell>
  );
}
