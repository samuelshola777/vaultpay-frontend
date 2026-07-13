"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageHeader, Loading, ErrorBox, StatusBadge } from "@/components/ui";
import { apiRequest, dateTime } from "@/lib/api";
import type { AdminUser, PageResponse, UserStatus } from "@/lib/types";
const statuses: UserStatus[] = ["ACTIVE", "INACTIVE", "BLOCKED", "SUSPENDED"];
export default function Users() {
  const [page, setPage] = useState(1);
  const [d, setD] = useState<PageResponse<AdminUser>>();
  const [e, setE] = useState("");
  const load = useCallback(() =>
    apiRequest<PageResponse<AdminUser>>(
      `/api/v1/admin/private/users?page=${page}&size=20`,
    )
      .then((r) => setD(r.data))
      .catch((x) => setE(x.message)), [page]);
  useEffect(() => {
    void load();
  }, [load]);
  async function status(id: string, s: UserStatus) {
    try {
      await apiRequest(`/api/v1/admin/private/users/${id}/status?status=${s}`, {
        method: "PUT",
      });
      load();
    } catch (x) {
      setE(x instanceof Error ? x.message : "Update failed");
    }
  }
  if (!d && !e) return <Loading />;
  return (
    <>
      <PageHeader
        title="Users"
        copy="Review accounts and control access status."
      />
      {e && <ErrorBox message={e} />}{" "}
      {d && (
        <>
          <div
            className="overflow-x-auto rounded-2xl border bg-white"
            style={{ borderColor: "var(--border)" }}
          >
            <table className="w-full min-w-[850px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {d.content.map((u) => (
                  <tr
                    key={u.id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-4">
                      <Link
                        href={`/admin/users/${u.id}`}
                        className="font-semibold text-[#0d4f43]"
                      >
                        {u.firstName} {u.lastName}
                      </Link>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="p-4">{u.role}</td>
                    <td className="p-4">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="p-4 text-slate-500">
                      {dateTime(u.createdAt)}
                    </td>
                    <td className="p-4">
                      <select
                        className="rounded-lg border p-2"
                        value={u.status}
                        onChange={(x) =>
                          status(u.id, x.target.value as UserStatus)
                        }
                      >
                        {statuses.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex justify-between">
            <button
              className="btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((x) => x - 1)}
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {Math.max(d.totalPages, 1)}
            </span>
            <button
              className="btn-secondary"
              disabled={d.last}
              onClick={() => setPage((x) => x + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </>
  );
}
