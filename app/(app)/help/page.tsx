"use client";
import { useEffect, useState } from "react";
import { CircleHelp, Server } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { apiRequest } from "@/lib/api";
import type { HealthStatus } from "@/lib/types";
const faqs = [
  [
    "How do I fund my wallet?",
    "Open Wallet, choose Fund wallet, enter an amount, and complete the secure Paystack checkout.",
  ],
  [
    "Why is money held?",
    "A held balance belongs to a transfer or withdrawal still being finalized. It returns or settles when processing completes.",
  ],
  [
    "How do I withdraw?",
    "Save a beneficiary, open Withdraw, choose the bank account, enter your amount and confirm with your wallet PIN.",
  ],
  [
    "Is KYC available?",
    "KYC is intentionally outside this release and can be added after the core money flow is stable.",
  ],
];
export default function Help() {
  const [health, setHealth] = useState("CHECKING");
  useEffect(() => {
    apiRequest<HealthStatus>("/api/v1/system/health")
      .then((r) => setHealth(r.data.status))
      .catch(() => setHealth("UNAVAILABLE"));
  }, []);
  return (
    <>
      <PageHeader
        title="Help centre"
        copy="Quick answers about using VaultPay."
      />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_.6fr]">
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details className="card-flat group" key={q}>
              <summary className="cursor-pointer list-none font-semibold">
                {q}
              </summary>
              <p className="mt-3 text-sm leading-6 text-slate-600">{a}</p>
            </details>
          ))}
        </div>
        <div className="card h-fit">
          <CircleHelp className="text-[#0d4f43]" />
          <h2 className="mt-4 font-semibold">Need more help?</h2>
          <p className="mt-2 text-sm text-slate-500">
            Support messaging will be enabled when a backend support endpoint is
            available.
          </p>
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs">
            <Server size={16} />
            <span>
              API status: <b>{health}</b>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
