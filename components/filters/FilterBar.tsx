"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

export interface FilterBarProps {
  sectors: string[];
  industries: string[];
  /** Extra hidden fields to always preserve (e.g. holding period on Strategy Builder). */
  preserveParams?: string[];
}

const GUIDANCE_OPTIONS = [
  { value: "", label: "Any" },
  { value: "RAISED", label: "Raised" },
  { value: "MAINTAINED", label: "Maintained" },
  { value: "LOWERED", label: "Lowered" },
  { value: "MIXED", label: "Mixed" },
  { value: "NONE", label: "None" },
];

function inputClass() {
  return "w-full rounded-md border border-hairline bg-surface-raised px-2.5 py-1.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-series-1 focus:outline-none";
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">{label}</span>
      {children}
    </label>
  );
}

export function FilterBar({ sectors, industries, preserveParams = [] }: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [expanded, setExpanded] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();

    preserveParams.forEach((key) => {
      const value = searchParams.get(key);
      if (value) params.set(key, value);
    });

    for (const [key, value] of formData.entries()) {
      if (typeof value === "string" && value.trim() !== "") params.set(key, value.trim());
    }

    router.push(`${pathname}?${params.toString()}`);
  }

  function handleReset() {
    const params = new URLSearchParams();
    preserveParams.forEach((key) => {
      const value = searchParams.get(key);
      if (value) params.set(key, value);
    });
    router.push(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
  }

  const get = (key: string) => searchParams.get(key) ?? "";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-hairline bg-surface p-3"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-28">
          <Field label="Ticker">
            <input name="ticker" defaultValue={get("ticker")} placeholder="NVDA" className={inputClass()} />
          </Field>
        </div>
        <div className="w-40">
          <Field label="Sector">
            <select name="sector" defaultValue={get("sector")} className={inputClass()}>
              <option value="">All Sectors</option>
              {sectors.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="w-44">
          <Field label="Industry">
            <select name="industry" defaultValue={get("industry")} className={inputClass()}>
              <option value="">All Industries</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="w-36">
          <Field label="Guidance">
            <select name="guidanceStatus" defaultValue={get("guidanceStatus")} className={inputClass()}>
              {GUIDANCE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
        >
          {expanded ? "Fewer filters" : "More filters"}
        </button>
        <button
          type="submit"
          className="rounded-md bg-series-1 px-4 py-1.5 text-xs font-semibold text-white hover:bg-series-1/90"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-md px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink-primary"
        >
          Reset
        </button>
      </div>

      {expanded && (
        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-hairline pt-3 sm:grid-cols-3 lg:grid-cols-6">
          <Field label="Company Name">
            <input name="company" defaultValue={get("company")} placeholder="Apple" className={inputClass()} />
          </Field>
          <Field label="Fiscal Year">
            <input name="fiscalYear" defaultValue={get("fiscalYear")} placeholder="2024" className={inputClass()} />
          </Field>
          <Field label="Market Cap Min ($M)">
            <input name="marketCapMin" defaultValue={get("marketCapMin")} placeholder="10000" className={inputClass()} />
          </Field>
          <Field label="Market Cap Max ($M)">
            <input name="marketCapMax" defaultValue={get("marketCapMax")} placeholder="3000000" className={inputClass()} />
          </Field>
          <Field label="Date From">
            <input type="date" name="dateFrom" defaultValue={get("dateFrom")} className={inputClass()} />
          </Field>
          <Field label="Date To">
            <input type="date" name="dateTo" defaultValue={get("dateTo")} className={inputClass()} />
          </Field>
          <Field label="EPS Surprise Min (%)">
            <input name="epsSurpriseMin" defaultValue={get("epsSurpriseMin")} placeholder="-50" className={inputClass()} />
          </Field>
          <Field label="EPS Surprise Max (%)">
            <input name="epsSurpriseMax" defaultValue={get("epsSurpriseMax")} placeholder="50" className={inputClass()} />
          </Field>
          <Field label="Revenue Surprise Min (%)">
            <input name="revenueSurpriseMin" defaultValue={get("revenueSurpriseMin")} placeholder="-20" className={inputClass()} />
          </Field>
          <Field label="Revenue Surprise Max (%)">
            <input name="revenueSurpriseMax" defaultValue={get("revenueSurpriseMax")} placeholder="20" className={inputClass()} />
          </Field>
          <Field label="EPS Result">
            <select name="epsResult" defaultValue={get("epsResult")} className={inputClass()}>
              <option value="">Any</option>
              <option value="beat">Beat</option>
              <option value="miss">Missed</option>
            </select>
          </Field>
          <Field label="Revenue Result">
            <select name="revenueResult" defaultValue={get("revenueResult")} className={inputClass()}>
              <option value="">Any</option>
              <option value="beat">Beat</option>
              <option value="miss">Missed</option>
            </select>
          </Field>
          <Field label="1-Day Reaction">
            <select name="reaction" defaultValue={get("reaction")} className={inputClass()}>
              <option value="">Any</option>
              <option value="positive">Positive</option>
              <option value="negative">Negative</option>
            </select>
          </Field>
        </div>
      )}
    </form>
  );
}
