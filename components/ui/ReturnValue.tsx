import { formatPercent, returnColorClass } from "@/lib/utils/format";

export function ReturnValue({
  value,
  decimals = 2,
  className = "",
}: {
  value: number | null | undefined;
  decimals?: number;
  className?: string;
}) {
  return (
    <span className={`tabular-nums font-medium ${returnColorClass(value)} ${className}`}>
      {formatPercent(value, decimals)}
    </span>
  );
}
