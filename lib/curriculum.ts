/**
 * Structure of the Tunisian school system used to organise the whole catalogue.
 * Section and subject lists are configuration: adjust them here if the bookstore's
 * catalogue or the official programme changes.
 */

export type LevelId = "primaire" | "college" | "lycee";

export type SchoolYear = {
  id: string;
  level: LevelId;
  label: string;
  short: string;
  /** Section ids available for this year. Empty = no section choice (tronc commun). */
  sections: string[];
};

export type Level = {
  id: LevelId;
  label: string;
  fullLabel: string;
  description: string;
  ages: string;
};

export const LEVELS: Level[] = [
  {
    id: "primaire",
    label: "Primaire",
    fullLabel: "Enseignement primaire",
    description: "De la 1ère à la 6ème année",
    ages: "6 – 12 ans",
  },
  {
    id: "college",
    label: "Collège",
    fullLabel: "Enseignement de base – Collège",
    description: "7ème, 8ème et 9ème année",
    ages: "12 – 15 ans",
  },
  {
    id: "lycee",
    label: "Lycée",
    fullLabel: "Enseignement secondaire – Lycée",
    description: "De la 1ère année au Baccalauréat",
    ages: "15 – 19 ans",
  },
];

export const SECTIONS: Record<string, string> = {
  "sciences": "Sciences",
  "sciences-experimentales": "Sciences expérimentales",
  "mathematiques": "Mathématiques",
  "lettres": "Lettres",
  "economie-services": "Économie et services",
  "economie-gestion": "Économie et gestion",
  "sciences-techniques": "Sciences techniques",
  "technologies-informatique": "Technologies de l'informatique",
  "sciences-informatique": "Sciences de l'informatique",
  "sport": "Sport",
};

const BAC_SECTIONS = [
  "mathematiques",
  "sciences-experimentales",
  "sciences-techniques",
  "sciences-informatique",
  "economie-gestion",
  "lettres",
  "sport",
];

export const YEARS: SchoolYear[] = [
  { id: "1-primaire", level: "primaire", label: "1ère année", short: "1ère", sections: [] },
  { id: "2-primaire", level: "primaire", label: "2ème année", short: "2ème", sections: [] },
  { id: "3-primaire", level: "primaire", label: "3ème année", short: "3ème", sections: [] },
  { id: "4-primaire", level: "primaire", label: "4ème année", short: "4ème", sections: [] },
  { id: "5-primaire", level: "primaire", label: "5ème année", short: "5ème", sections: [] },
  { id: "6-primaire", level: "primaire", label: "6ème année", short: "6ème", sections: [] },
  { id: "7-college", level: "college", label: "7ème année", short: "7ème", sections: [] },
  { id: "8-college", level: "college", label: "8ème année", short: "8ème", sections: [] },
  { id: "9-college", level: "college", label: "9ème année", short: "9ème", sections: [] },
  { id: "1-secondaire", level: "lycee", label: "1ère année secondaire", short: "1ère", sections: [] },
  {
    id: "2-secondaire",
    level: "lycee",
    label: "2ème année secondaire",
    short: "2ème",
    sections: ["sciences", "lettres", "economie-services", "technologies-informatique", "sport"],
  },
  { id: "3-secondaire", level: "lycee", label: "3ème année secondaire", short: "3ème", sections: BAC_SECTIONS },
  { id: "4-secondaire", level: "lycee", label: "4ème année (Bac)", short: "Bac", sections: BAC_SECTIONS },
];

export const SUBJECTS: Record<string, string> = {
  "mathematiques": "Mathématiques",
  "francais": "Français",
  "arabe": "Arabe",
  "anglais": "Anglais",
  "eveil-scientifique": "Éveil scientifique",
  "sciences": "Sciences de la vie et de la terre",
  "physique": "Physique-Chimie",
  "informatique": "Informatique",
  "histoire-geo": "Histoire-Géographie",
  "philosophie": "Philosophie",
  "economie": "Économie",
  "gestion": "Gestion",
  "technologie": "Technologie",
};

export const getLevel = (id?: string | null) => LEVELS.find((l) => l.id === id);
export const getYear = (id?: string | null) => YEARS.find((y) => y.id === id);
export const yearsOf = (level: LevelId) => YEARS.filter((y) => y.level === level);
export const sectionLabel = (id?: string | null) => (id ? SECTIONS[id] ?? id : undefined);
export const subjectLabel = (id: string) => SUBJECTS[id] ?? id;

/** Visual identity for each level: always shown together with its text label. */
export const LEVEL_STYLE: Record<LevelId, { badge: string; tint: string; solid: string }> = {
  primaire: { badge: "bg-teal-50 text-teal-800 ring-teal-200", tint: "bg-teal-50", solid: "bg-teal-700" },
  college: { badge: "bg-violet-50 text-violet-800 ring-violet-200", tint: "bg-violet-50", solid: "bg-violet-700" },
  lycee: { badge: "bg-blue-50 text-blue-800 ring-blue-200", tint: "bg-blue-50", solid: "bg-blue-700" },
};
