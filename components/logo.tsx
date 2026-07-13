import Link from "next/link";
import { Landmark } from "lucide-react";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 font-bold tracking-tight"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-[#0d4f43] text-white">
        <Landmark size={19} />
      </span>
      <span>VaultPay</span>
    </Link>
  );
}
