"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { ErrorBox, Field } from "@/components/ui";
import { useAuth } from "@/components/auth-provider";
export default function Login() {
  return <Suspense fallback={<p>Loading…</p>}><LoginForm /></Suspense>;
}

function LoginForm() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      const user = await login(
        String(data.get("email")),
        String(data.get("password")),
      );
      router.replace(
        ["ADMIN", "SUPER_ADMIN"].includes(user.role) ? "/admin" : "/dashboard",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title="Welcome back"
      copy="Sign in to manage your VaultPay account."
    >
      <form className="space-y-5" onSubmit={submit}>
        {error && <ErrorBox message={error} />}
        <Field label="Email address">
          <input
            className="input"
            name="email"
            type="email"
            defaultValue={email}
            required
            autoComplete="email"
          />
        </Field>
        <Field label="Password">
          <div className="relative">
            <input
              className="input pr-12"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-slate-600 focus-visible:outline-2 focus-visible:outline-[#0d4f43]"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </Field>
        <div className="text-right">
          <Link
            className="text-sm font-medium text-[#0d4f43]"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        </div>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-sm text-slate-500">
          New to VaultPay?{" "}
          <Link className="font-semibold text-[#0d4f43]" href="/register">
            Create account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
