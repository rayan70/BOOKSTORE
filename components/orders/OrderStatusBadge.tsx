import type { OrderStatus } from "@/lib/order-status";
import { STATUS_INFO, statusLabel } from "@/lib/order-status";

/** Small coloured pill used wherever an order status is shown (shop and admin). */
export function OrderStatusBadge({
  status,
  deliveryMethod,
  className = "",
}: {
  status: OrderStatus;
  deliveryMethod: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_INFO[status].badge} ${className}`}
    >
      {statusLabel(status, deliveryMethod)}
    </span>
  );
}
