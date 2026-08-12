"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "earningsDateDesc", label: "Date (Newest First)" },
  { value: "earningsDateAsc", label: "Date (Oldest First)" },
  { value: "epsSurpriseDesc", label: "EPS Surprise (High to Low)" },
  { value: "nextDayReturnDesc", label: "1-Day Return (High to Low)" },
];

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("orderBy") ?? "earningsDateDesc";

  function select(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("orderBy", value);
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <select
      value={current}
      onChange={(e) => select(e.target.value)}
      className="rounded-md border border-hairline bg-surface-raised px-2.5 py-1.5 text-sm text-ink-primary focus:border-series-1 focus:outline-none"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
