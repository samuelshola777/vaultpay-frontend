"use client";
import { useEffect, useState } from "react";
import { PageHeader, Loading, ErrorBox, Empty } from "@/components/ui";
import { apiRequest, dateTime } from "@/lib/api";
import type { ActivityLog, PageResponse } from "@/lib/types";
export default function Logs() {
  const [page, setPage] = useState(1);
  const [d, setD] = useState<PageResponse<ActivityLog>>();
  const [e, setE] = useState("");
  useEffect(() => {
    apiRequest<PageResponse<ActivityLog>>(
      `/api/v1/admin/private/activity-logs?page=${page}&size=20`,
    )
      .then((r) => setD(r.data))
      .catch((x) => setE(x.message));
  }, [page]);
  return (
    <>
      <PageHeader
        title="Activity logs"
        copy="An auditable trail of important platform actions."
      />
      {e && <ErrorBox message={e} />}{" "}
      {!d ? (
        <Loading />
      ) : !d.content.length ? (
        <Empty />
      ) : (
        <>
          <div className="space-y-3">
            {d.content.map((l) => (
              <div className="card-flat" key={l.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">
                    {l.action.replaceAll("_", " ")}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {dateTime(l.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{l.description}</p>
                <div className="mt-3 flex gap-3 text-xs text-slate-400">
                  <span>{l.module}</span>
                  {l.ipAddress && <span>{l.ipAddress}</span>}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-between">
            <button
              className="btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((x) => x - 1)}
            >
              Previous
            </button>
            <span className="text-sm">Page {page}</span>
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
