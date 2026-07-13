"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiRequest, money } from "@/lib/api";
import type { PaymentVerification } from "@/lib/types";
function Result() {
  const q = useSearchParams();
  const ref = q.get("reference") || q.get("trxref");
  const [d, setD] = useState<PaymentVerification>();
  const [e, setE] = useState(ref ? "" : "Payment reference is missing");
  useEffect(() => {
    if (!ref) return;
    apiRequest<PaymentVerification>(
      `/api/v1/payments/private/verify/${encodeURIComponent(ref)}`,
      { method: "POST" },
    )
      .then((r) => setD(r.data))
      .catch((x) => setE(x.message));
  }, [ref]);
  if (!d && !e)
    return <div className="card text-center">Verifying your payment…</div>;
  const ok = d?.status === "COMPLETED";
  return (
    <div className="card mx-auto max-w-lg text-center">
      {ok ? (
        <CheckCircle2 className="mx-auto text-emerald-600" size={52} />
      ) : (
        <XCircle className="mx-auto text-rose-600" size={52} />
      )}
      <h1 className="mt-5 text-2xl font-semibold">
        {ok ? "Wallet funded" : "Payment not completed"}
      </h1>
      <p className="mt-2 text-slate-500">
        {e || `${money(d?.amount || 0)} · ${d?.reference}`}
      </p>
      <Link href="/wallet" className="btn-primary mt-6">
        Return to wallet
      </Link>
    </div>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Result />
    </Suspense>
  );
}
