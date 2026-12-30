"use client";

import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";

type Challenge = { challengeId: string; otp: string };

function DemoForm() {
  const flow = useSearchParams().get("flow") === "password-reset" ? "password-reset" : "signup";
  const signup = flow === "signup";
  const path = `/api/v1/users/public/demo-otp/${flow}`;
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);

  async function requestCode() {
    setBusy(true);
    setError("");
    try {
      const response = await apiRequest<Challenge>(`${path}/start`, { method: "POST" });
      setChallenge(response.data);
      setOtp("");
      setVerified(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not generate a demo code.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest(`${path}/verify`, {
        method: "POST",
        body: jsonBody({ challengeId: challenge.challengeId, otp }),
      });
      setChallenge(null);
      setOtp("");
      setVerified(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not verify the demo code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title={signup ? "Signup OTP demo" : "Password reset OTP demo"}
      copy="Try code verification without entering an email or password."
    >
      <div className="space-y-5">
        {error && <ErrorBox message={error} />}
        {verified && (
          <p className="success-box" role="status">
            {signup ? "Demo signup verified." : "Demo password reset verified."}
          </p>
        )}
        {challenge && (
          <form className="space-y-5" onSubmit={verifyCode}>
            <div className="grid justify-items-center gap-2 rounded-xl bg-[#dceee9] px-4 py-5 text-center text-[#0d4f43]" role="status">
              <p className="text-sm font-semibold">This is your OTP. Type it in to continue.</p>
              <ArrowDown aria-hidden="true" size={20} />
              <p className="font-mono text-3xl font-bold tracking-[.25em]">{challenge.otp}</p>
            </div>
            <Field label="6-digit code">
              <input
                className="input text-center font-mono tracking-[.25em]"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
              />
            </Field>
            <button className="btn-primary w-full" disabled={busy}>Verify code</button>
          </form>
        )}
        <button
          type="button"
          className={challenge ? "btn-secondary w-full" : "btn-primary w-full"}
          onClick={requestCode}
          disabled={busy}
        >
          {challenge || verified ? "Generate a new demo code" : "Generate demo code"}
        </button>
        <Link className="btn-secondary w-full" href={signup ? "/register" : "/forgot-password"}>
          {signup ? "Back to signup" : "Back to password reset"}
        </Link>
      </div>
    </AuthShell>
  );
}

export default function DemoOtpPage() {
  return <Suspense fallback={<p>Loading…</p>}><DemoForm /></Suspense>;
}
