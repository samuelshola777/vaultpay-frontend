"use client";
import Link from "next/link";
import { Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui";
import { useAuth } from "@/components/auth-provider";
import { dateTime } from "@/lib/api";
export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader
        title="Profile"
        copy="Your verified VaultPay account information."
        action={
          <Link className="btn-secondary" href="/security">
            Security settings
          </Link>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[.75fr_1.25fr]">
        <div className="card text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-100 text-emerald-800">
            <UserRound size={34} />
          </span>
          <h2 className="mt-4 text-xl font-semibold">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-sm text-slate-500">
            {user.role.replaceAll("_", " ")}
          </p>
          <div className="mt-4">
            <StatusBadge status={user.status} />
          </div>
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold">Personal information</h2>
          <dl className="mt-6 space-y-5">
            {[
              [Mail, "Email address", user.email],
              [Phone, "Phone number", user.phoneNumber || "—"],
              [
                ShieldCheck,
                "Email verification",
                user.emailVerified ? "Verified" : "Not verified",
              ],
              [UserRound, "Member since", dateTime(user.createdAt)],
            ].map(([Icon, label, value]) => (
              <div className="flex gap-3" key={String(label)}>
                <Icon className="text-slate-400" size={19} />
                <div>
                  <dt className="text-xs text-slate-500">{String(label)}</dt>
                  <dd className="mt-1 font-medium">{String(value)}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="mt-7 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            Profile editing is intentionally disabled until the backend provides
            a verified profile-update endpoint.
          </p>
        </div>
      </div>
    </>
  );
}
