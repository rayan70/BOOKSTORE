const dinar = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** Tunisian dinar, 3 decimals: 12,500 DT */
export const formatPrice = (value: number) => `${dinar.format(value)} DT`;
