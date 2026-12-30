"use client";

import { AlertCircle, ArrowDown, Inbox, LoaderCircle } from "lucide-react";
import type { TransactionStatus, UserStatus, WalletStatus } from "@/lib/types";

export function PageHeader({
  title,
  copy,
  action,
}: {
  title: string;
  copy?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="page-title">{title}</h1>
        {copy && <p className="page-copy">{copy}</p>}
      </div>
      {action}
    </div>
  );
}
export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div className="card-flat flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500">
      <LoaderCircle className="animate-spin" size={20} />
      {label}…
    </div>
  );
}
export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="error-box flex items-start gap-2">
      <AlertCircle className="mt-0.5 shrink-0" size={17} />
      <span>{message}</span>
    </div>
  );
}
export function OtpCallout({ code }: { code: string }) {
  return (
    <div
      role="status"
      className="grid justify-items-center gap-2 rounded-xl border border-[#dce6e2] bg-[#dceee9] p-4 text-center text-[#0d4f43]"
    >
      <p className="text-sm font-semibold">This is your OTP. Type it in to continue.</p>
      <ArrowDown aria-hidden="true" size={20} />
      <p className="pl-[.25em] font-mono text-3xl font-bold tracking-[.25em]">{code}</p>
    </div>
  );
}
export function Empty({
  title = "Nothing here yet",
  copy = "New activity will appear here.",
}: {
  title?: string;
  copy?: string;
}) {
  return (
    <div className="card-flat grid min-h-52 place-items-center text-center">
      <div>
        <Inbox className="mx-auto mb-3 text-slate-400" />
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{copy}</p>
      </div>
    </div>
  );
}
export function StatusBadge({
  status,
}: {
  status: TransactionStatus | UserStatus | WalletStatus | string;
}) {
  const good = ["ACTIVE", "COMPLETED", "SUCCESS", "READ"].includes(status);
  const bad = ["FAILED", "BLOCKED", "SUSPENDED", "FROZEN", "CLOSED"].includes(
    status,
  );
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${good ? "bg-emerald-50 text-emerald-700" : bad ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs text-slate-500">{hint}</span>
      )}
    </label>
  );
}
export function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="card-flat">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{label}</span>
        {icon}
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}
