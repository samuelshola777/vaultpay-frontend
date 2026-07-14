import { redirect } from "next/navigation";

type PaymentCallbackPageProps = {
  searchParams: Promise<{
    reference?: string | string[];
    trxref?: string | string[];
  }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PaymentCallbackPage({
  searchParams,
}: PaymentCallbackPageProps) {
  const query = await searchParams;
  const reference = firstValue(query.reference) || firstValue(query.trxref);
  const destination = new URLSearchParams();

  if (reference) destination.set("reference", reference);

  redirect(
    `/wallet/fund/result${destination.size ? `?${destination.toString()}` : ""}`,
  );
}
