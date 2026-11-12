/**
 * Store settings. Every value marked "À CONFIGURER" is a placeholder to be replaced
 * with the bookstore's real information before going live.
 */

export const STORE = {
  name: "Librairie Arij",
  tagline: "Livres scolaires et parascolaires",
  // À CONFIGURER
  address: "Adresse de la librairie, Tunisie",
  phone: "+216 00 000 000",
  phoneHref: "tel:+21600000000",
  email: "contact@librairie-arij.tn",
  hours: ["Lun – Sam : 8h30 – 19h00", "Dimanche : fermé"],
  social: {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
  },
};

export type DeliveryMethod = {
  id: string;
  label: string;
  description: string;
  /** Fee in TND. */
  fee: number;
  /** Order subtotal (TND) from which delivery becomes free. null = never free. */
  freeFrom: number | null;
  needsAddress: boolean;
};

export type PaymentMethod = {
  id: string;
  label: string;
  description: string;
  /** Delivery method ids this payment works with. Empty = all. */
  onlyFor?: string[];
};

// À CONFIGURER: fees, thresholds and delays are examples.
export const DELIVERY_METHODS: DeliveryMethod[] = [
  {
    id: "domicile",
    label: "Livraison à domicile",
    description: "Partout en Tunisie, sous 2 à 4 jours ouvrables",
    fee: 7,
    freeFrom: 100,
    needsAddress: true,
  },
  {
    id: "retrait",
    label: "Retrait en librairie",
    description: "Gratuit, prêt sous 24 h — nous vous appelons",
    fee: 0,
    freeFrom: null,
    needsAddress: false,
  },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "livraison", label: "Paiement à la livraison", description: "En espèces, à la réception du colis", onlyFor: ["domicile"] },
  { id: "magasin", label: "Paiement en librairie", description: "Espèces ou carte au moment du retrait", onlyFor: ["retrait"] },
  { id: "virement", label: "Virement bancaire", description: "Nos coordonnées bancaires vous sont envoyées après la commande" },
];

export const GOVERNORATES = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba", "Kairouan",
  "Kasserine", "Kébili", "Le Kef", "Mahdia", "La Manouba", "Médenine", "Monastir", "Nabeul",
  "Sfax", "Sidi Bouzid", "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan",
];

export const deliveryFee = (method: DeliveryMethod | undefined, subtotal: number) =>
  !method ? 0 : method.freeFrom != null && subtotal >= method.freeFrom ? 0 : method.fee;
