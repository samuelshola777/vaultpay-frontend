"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader, Loading, ErrorBox, StatusBadge } from "@/components/ui";
import { apiRequest, dateTime } from "@/lib/api";
import type { AdminUser, PageResponse } from "@/lib/types";
export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const [u, setU] = useState<AdminUser>();
  const [e, setE] = useState("");
  useEffect(() => {
    apiRequest<PageResponse<AdminUser>>(
      "/api/v1/admin/private/users?page=1&size=100",
    )
      .then((r) => {
        const found = r.data.content.find((x) => x.id === id);
        if (found) setU(found);
        else setE("User was not found in the available account list.");
      })
      .catch((x) => setE(x.message));
  }, [id]);
  if (!u && !e) return <Loading />;
  return (
    <>
      <PageHeader
        title="User details"
        action={
          <Link className="btn-secondary" href="/admin/users">
            Back to users
          </Link>
        }
      />
      {e && <ErrorBox message={e} />}{" "}
      {u && (
        <div className="card max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                {u.firstName} {u.lastName}
              </h2>
              <p className="text-slate-500">{u.email}</p>
            </div>
            <StatusBadge status={u.status} />
          </div>
          <dl
            className="mt-7 grid gap-5 border-t pt-6 sm:grid-cols-2"
            style={{ borderColor: "var(--border)" }}
          >
            {[
              ["User ID", u.id],
              ["Phone", u.phoneNumber || "—"],
              ["Role", u.role],
              ["Email verified", u.emailVerified ? "Yes" : "No"],
              ["Joined", dateTime(u.createdAt)],
            ].map(([a, b]) => (
              <div key={a}>
                <dt className="text-xs uppercase text-slate-500">{a}</dt>
                <dd className="mt-1 break-all font-medium">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  );
}
