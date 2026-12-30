"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Trash2, Plus, Search } from "lucide-react";
import { PageHeader, Field, ErrorBox, Empty } from "@/components/ui";
import { apiRequest, jsonBody } from "@/lib/api";
import type { Bank, Beneficiary } from "@/lib/types";

function BankDropdown({ banks }: { banks: Bank[] }) {
  const inputId = useId();
  const listId = `${inputId}-banks`;
  const listRef = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<Bank | null>(null);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const filter = selected ? "" : query.trim().toLowerCase();
  const matches = banks.filter((bank) => bank.name.toLowerCase().includes(filter));
  const activeBank = expanded ? matches[activeIndex] : undefined;

  useEffect(() => {
    if (expanded && activeIndex >= 0) {
      listRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, expanded]);

  function selectBank(bank: Bank) {
    setSelected(bank);
    setQuery(bank.name);
    setExpanded(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setExpanded(true);
      setActiveIndex((index) =>
        event.key === "ArrowDown"
          ? Math.min(index + 1, matches.length - 1)
          : index < 0 ? matches.length - 1 : Math.max(index - 1, 0),
      );
    } else if (event.key === "Enter" && expanded) {
      event.preventDefault();
      if (activeBank) selectBank(activeBank);
    } else if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setExpanded(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="relative">
      <label className="label" htmlFor={inputId}>Bank</label>
      <div className="relative">
        <input
          id={inputId}
          className="input pr-10"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={activeBank ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          placeholder="Search banks"
          value={query}
          required
          onFocus={() => setExpanded(true)}
          onClick={() => setExpanded(true)}
          onBlur={() => {
            setExpanded(false);
            setActiveIndex(-1);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(null);
            setExpanded(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
        />
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>
      <input type="hidden" name="bankCode" value={selected?.code ?? ""} />
      {expanded && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-[#dce6e2] bg-white p-1 shadow-lg">
          <ul id={listId} ref={listRef} role="listbox" aria-label="Banks" className="max-h-56 overflow-y-auto">
            {matches.map((bank, index) => (
              <li
                id={`${listId}-${index}`}
                key={bank.code}
                role="option"
                aria-selected={bank.code === selected?.code}
                className={`cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-[#edf3f1] ${index === activeIndex ? "bg-[#dceee9]" : ""}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectBank(bank)}
              >
                {bank.name}
              </li>
            ))}
          </ul>
          {!matches.length && (
            <p role="status" className="px-3 py-2 text-sm text-slate-600">No matching banks.</p>
          )}
        </div>
      )}
    </div>
  );
}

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
    if (!bank) {
      setE("Select a bank from the list.");
      return;
    }
    try {
      await apiRequest("/api/v1/beneficiaries/private", {
        method: "POST",
        body: jsonBody({
          accountNumber: d.get("accountNumber"),
          bankCode: bank.code,
          bankName: bank.name,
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
          <BankDropdown banks={banks} />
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
