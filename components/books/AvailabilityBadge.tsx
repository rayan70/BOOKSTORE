import type { Availability } from "@/lib/types";

const MAP: Record<Availability, { label: string; dot: string; text: string }> = {
  in_stock: { label: "En stock", dot: "bg-success", text: "text-success" },
  low_stock: { label: "Stock limité", dot: "bg-amber-500", text: "text-amber-800" },
  out_of_stock: { label: "Épuisé", dot: "bg-danger", text: "text-danger" },
};

export function AvailabilityBadge({ availability, compact = false }: { availability: Availability; compact?: boolean }) {
  const a = MAP[availability];
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${compact ? "text-xs" : "text-sm"} ${a.text}`}>
      <span aria-hidden className={`size-2 rounded-full ${a.dot}`} />
      {a.label}
    </span>
  );
}
