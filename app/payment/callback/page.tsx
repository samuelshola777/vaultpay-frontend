"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={<p className="p-6 text-center">Returning to VaultPay…</p>}>
      <PaymentReturn />
    </Suspense>
  );
}

function PaymentReturn() {
  const query = useSearchParams();
  const reference = query.get("reference") || query.get("trxref");
  const destination = new URLSearchParams();

  if (reference) destination.set("reference", reference);
  const result = `/wallet/fund/result${destination.size ? `?${destination}` : ""}`;

  // Finish the cross-site return before navigating to the authenticated page.
  useEffect(() => {
    window.location.replace(result);
  }, [result]);

  return (
    <p className="p-6 text-center">
      Returning to VaultPay… <Link className="underline" href={result}>Continue</Link>
    </p>
  );
}
