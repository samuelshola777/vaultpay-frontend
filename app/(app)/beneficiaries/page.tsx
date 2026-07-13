"use client";
import { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { PageHeader, Field, ErrorBox, Empty } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
import type { Bank, Beneficiary } from "@/lib/types";
export default function Beneficiaries() {
  const [list, setList] = useState<Beneficiary[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [e, setE] = useState("");
  const [open, setOpen] = useState(false);
  const load = () =>
    apiRequest<Beneficiary[]>("/api/v1/beneficiaries/private")
      .then((r) => setList(r.data))
      .catch((x) => setE(x.message));
  useEffect(() => {
    load();
    apiRequest<Bank[]>("/api/v1/beneficiaries/private/banks")
      .then((r) => setBanks(r.data))
      .catch((x) => setE(x.message));
  }, []);
  async function add(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const d = new FormData(ev.currentTarget);
    const bank = banks.find((x) => x.code === d.get("bankCode"));
    try {
      await apiRequest("/api/v1/beneficiaries/private", {
        method: "POST",
        body: jsonBody({
          accountNumber: d.get("accountNumber"),
          bankCode: d.get("bankCode"),
          bankName: bank?.name,
        }),
      });
      setOpen(false);
      load();
    } catch (x) {
      setE(x instanceof Error ? x.message : "Could not add beneficiary");
    }
  }
  async function remove(id: string) {
    if (!confirm("Remove this beneficiary?")) return;
    try {
      await apiRequest(`/api/v1/beneficiaries/private/${id}`, {
        method: "DELETE",
      });
      setList((v) => v.filter((x) => x.id !== id));
    } catch (x) {
      setE(x instanceof Error ? x.message : "Could not remove");
    }
  }
  return (
    <>
      <PageHeader
        title="Beneficiaries"
        copy="Save trusted bank accounts for faster withdrawals."
        action={
          <button className="btn-primary" onClick={() => setOpen(!open)}>
            <Plus size={17} />
            Add beneficiary
          </button>
        }
      />
      {e && (
        <div className="mb-4">
          <ErrorBox message={e} />
        </div>
      )}
      {open && (
        <form
          className="card mb-5 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
          onSubmit={add}
        >
          <Field label="Account number">
            <input
              className="input"
              name="accountNumber"
              pattern="\d{10}"
              required
            />
          </Field>
          <Field label="Bank">
            <select className="input" name="bankCode" required>
              <option value="">Select bank</option>
              {banks.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
          <button className="btn-primary">Save</button>
        </form>
      )}
      {!list.length ? (
        <Empty
          title="No saved beneficiaries"
          copy="Add a bank account to begin."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((b) => (
            <div
              className="card-flat flex items-center justify-between"
              key={b.id}
            >
              <div>
                <h3 className="font-semibold">{b.accountName}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {b.bankName} · {b.accountNumber}
                </p>
              </div>
              <button
                className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                onClick={() => remove(b.id)}
                aria-label="Delete beneficiary"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
