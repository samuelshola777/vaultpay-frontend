import Link from "next/link";
import { dateTime, money } from "@/lib/api";
import type { Transaction } from "@/lib/types";
import { Empty, StatusBadge } from "@/components/ui";

export function TransactionTable({
  items,
  admin = false,
}: {
  items: Transaction[];
  admin?: boolean;
}) {
  if (!items.length) return <Empty title="No transactions" />;
  return (
    <div
      className="overflow-hidden rounded-2xl border bg-white"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4">Reference</th>
              <th className="px-5 py-4">Type</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr
                key={t.id}
                className="border-t hover:bg-slate-50"
                style={{ borderColor: "var(--border)" }}
              >
                <td className="px-5 py-4 font-medium">
                  <Link
                    className="text-[#0d4f43] hover:underline"
                    href={
                      admin
                        ? `/admin/transactions/${encodeURIComponent(t.reference)}`
                      : `/transactions/${encodeURIComponent(t.reference)}`
                    }
                  >
                    {t.reference}
                  </Link>
                </td>
                <td className="px-5 py-4">{t.type.replaceAll("_", " ")}</td>
                <td className="px-5 py-4 font-semibold">
                  {money(t.amount, t.currency)}
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={t.status} />
                </td>
                <td className="px-5 py-4 text-slate-500">
                  {dateTime(t.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
