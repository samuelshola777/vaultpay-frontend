"use client";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { PageHeader, Loading, ErrorBox, Empty } from "@/components/ui";
import { apiRequest, dateTime } from "@/lib/api";
import type { Notification, PageResponse } from "@/lib/types";
export default function Notifications() {
  const [data, setData] = useState<Notification[]>();
  const [e, setE] = useState("");
  const load = () =>
    apiRequest<PageResponse<Notification>>(
      "/api/v1/notifications/private?page=1&size=50",
    )
      .then((r) => setData(r.data.content))
      .catch((x) => setE(x.message));
  useEffect(() => {
    void load();
  }, []);
  async function read(id: string) {
    try {
      await apiRequest(`/api/v1/notifications/private/${id}/read`, {
        method: "PUT",
      });
      setData((v) => v?.map((x) => (x.id === id ? { ...x, read: true } : x)));
    } catch (x) {
      setE(x instanceof Error ? x.message : "Could not update");
    }
  }
  return (
    <>
      <PageHeader
        title="Notifications"
        copy="Security alerts and updates about your transactions."
      />
      {e && <ErrorBox message={e} />}{" "}
      {!data && !e ? (
        <Loading />
      ) : data?.length === 0 ? (
        <Empty title="You’re all caught up" />
      ) : (
        <div className="space-y-3">
          {data?.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.read && read(n.id)}
              className={`card-flat flex w-full gap-4 text-left ${!n.read ? "border-emerald-200 bg-emerald-50/40" : ""}`}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                <Bell size={18} />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-semibold">
                  {n.title}
                  {!n.read && (
                    <i className="size-2 rounded-full bg-emerald-600" />
                  )}
                </span>
                <span className="mt-1 block text-sm text-slate-600">
                  {n.message}
                </span>
                <span className="mt-2 block text-xs text-slate-400">
                  {dateTime(n.createdAt)}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
