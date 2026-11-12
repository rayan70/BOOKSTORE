/** Cover colours per subject, shared by the 2D (CSS) and 3D (WebGL) book covers. */
export const SUBJECT_COVER: Record<string, { bg: string; band: string }> = {
  mathematiques: { bg: "#1d3a6e", band: "#f97316" },
  francais: { bg: "#9f1239", band: "#fde68a" },
  arabe: { bg: "#065f46", band: "#fcd34d" },
  anglais: { bg: "#4c1d95", band: "#fda4af" },
  "eveil-scientifique": { bg: "#0f766e", band: "#fef08a" },
  sciences: { bg: "#166534", band: "#bbf7d0" },
  physique: { bg: "#1e40af", band: "#fdba74" },
  informatique: { bg: "#334155", band: "#67e8f9" },
  philosophie: { bg: "#7c2d12", band: "#fed7aa" },
  economie: { bg: "#3f6212", band: "#fde68a" },
  gestion: { bg: "#0e7490", band: "#fecaca" },
};
export const DEFAULT_COVER = { bg: "#14213d", band: "#f97316" };

export const coverColors = (subject: string) => SUBJECT_COVER[subject] ?? DEFAULT_COVER;
