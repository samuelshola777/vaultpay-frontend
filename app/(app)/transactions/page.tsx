"use client";
import { useEffect, useState } from "react";
import { PageHeader, Loading, ErrorBox } from "@/components/ui";
import { TransactionTable } from "@/components/transaction-table";
import { apiRequest } from "@/lib/api";
import type { PageResponse, Transaction } from "@/lib/types";
export default function Transactions() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PageResponse<Transaction>>();
  const [e, setE] = useState("");
  useEffect(() => {
    apiRequest<PageResponse<Transaction>>(
      `/api/v1/transactions/private?page=${page}&size=12`,
    )
      .then((r) => setData(r.data))
      .catch((x) => setE(x.message));
  }, [page]);
  return (
    <>
      <PageHeader
        title="Transactions"
        copy="A complete record of money in and out."
      />
      {e && <ErrorBox message={e} />}{" "}
      {!data && !e ? (
        <Loading />
      ) : (
        data && (
          <>
            <TransactionTable items={data.content} />
            <div className="mt-5 flex items-center justify-between">
              <button
                className="btn-secondary"
                disabled={data.first}
                onClick={() => setPage((x) => x - 1)}
              >
                Previous
              </button>
              <span className="text-sm text-slate-500">
              Page {page} of {Math.max(data.totalPages, 1)}
              </span>
              <button
                className="btn-secondary"
                disabled={data.last}
                onClick={() => setPage((x) => x + 1)}
              >
                Next
              </button>
            </div>
          </>
        )
      )}
    </>
  );
}
