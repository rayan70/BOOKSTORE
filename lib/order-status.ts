export const ORDER_STATUSES = ["nouvelle", "confirmee", "expediee", "livree", "annulee"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_INFO: Record<OrderStatus, { label: string; badge: string; next?: { status: OrderStatus; action: string } }> = {
  nouvelle: {
    label: "Nouvelle",
    badge: "bg-orange-100 text-orange-900 ring-orange-300",
    next: { status: "confirmee", action: "Confirmer la commande" },
  },
  confirmee: {
    label: "Confirmée",
    badge: "bg-blue-50 text-blue-800 ring-blue-200",
    next: { status: "expediee", action: "Marquer comme expédiée" },
  },
  expediee: {
    label: "Expédiée",
    badge: "bg-violet-50 text-violet-800 ring-violet-200",
    next: { status: "livree", action: "Marquer comme livrée" },
  },
  livree: { label: "Livrée", badge: "bg-green-50 text-green-800 ring-green-200" },
  annulee: { label: "Annulée", badge: "bg-slate-100 text-slate-700 ring-slate-300" },
};

/** For pickup orders, "expédiée" reads as "prête". */
export const statusLabel = (status: OrderStatus, deliveryMethod: string) =>
  status === "expediee" && deliveryMethod === "retrait" ? "Prête au retrait" : STATUS_INFO[status].label;
