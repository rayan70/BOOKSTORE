import type { Book } from "./types";

/**
 * DEMO CATALOGUE — placeholder products used to build and test the interface.
 *
 * Titles, prices and stock below are examples only. Authors, publishers and editions are
 * deliberately left null: they must come from the bookstore's verified product information
 * (no invented editions, curriculum references or official endorsements).
 * Used only to fill an empty database (db/seed.ts). Real books are managed in the admin area (/admin).
 */

type Seed = Omit<Book, "id" | "slug" | "author" | "publisher" | "edition" | "coverImage" | "addedAt"> & {
  addedAt?: string;
};

const seeds: Seed[] = [
  // ---------- Primaire ----------
  { title: "Mathématiques — Cahier d'exercices", level: "primaire", yearId: "1-primaire", subject: "mathematiques", language: "Arabe", price: 9.5, availability: "in_stock", bestSeller: true, description: "Exercices progressifs pour apprendre les nombres, compter et calculer, avec des activités illustrées." },
  { title: "Lecture et écriture — Mon premier cahier", level: "primaire", yearId: "1-primaire", subject: "arabe", language: "Arabe", price: 8.9, availability: "in_stock", description: "Activités de lecture, de graphisme et d'écriture des lettres pour bien démarrer l'année." },
  { title: "Mathématiques — Entraînement et révisions", level: "primaire", yearId: "2-primaire", subject: "mathematiques", language: "Arabe", price: 10.5, availability: "in_stock", description: "Fiches d'entraînement classées par chapitre et révisions de fin de trimestre." },
  { title: "Français — Je découvre le français", level: "primaire", yearId: "3-primaire", subject: "francais", language: "Français", price: 11.0, availability: "in_stock", description: "Vocabulaire, premières phrases et compréhension orale pour l'initiation au français." },
  { title: "Éveil scientifique — Activités et exercices", level: "primaire", yearId: "3-primaire", subject: "eveil-scientifique", language: "Arabe", price: 9.9, availability: "low_stock", description: "Observer, expérimenter et comprendre le monde avec des activités simples." },
  { title: "Mathématiques — Exercices corrigés", level: "primaire", yearId: "4-primaire", subject: "mathematiques", language: "Arabe", price: 12.0, availability: "in_stock", bestSeller: true, description: "Exercices de calcul, de géométrie et de résolution de problèmes avec corrigés détaillés." },
  { title: "Anglais — My first English book", level: "primaire", yearId: "4-primaire", subject: "anglais", language: "Anglais", price: 10.0, availability: "in_stock", addedAt: "2026-10-20", description: "Vocabulaire du quotidien, chansons et petits dialogues pour débuter l'anglais." },
  { title: "Mathématiques — Cahier d'activités", level: "primaire", yearId: "5-primaire", subject: "mathematiques", language: "Arabe", price: 12.5, availability: "in_stock", bestSeller: true, description: "Activités progressives sur les fractions, les mesures et la géométrie, avec des problèmes de la vie quotidienne." },
  { title: "Mathématiques — Préparation aux évaluations", level: "primaire", yearId: "5-primaire", subject: "mathematiques", language: "Arabe", price: 13.9, availability: "in_stock", addedAt: "2026-10-28", description: "Sujets d'entraînement par trimestre pour réviser avant les évaluations." },
  { title: "Mathématiques — Problèmes et logique", level: "primaire", yearId: "5-primaire", subject: "mathematiques", language: "Bilingue", price: 11.5, availability: "low_stock", description: "Problèmes à étapes et petits défis de logique pour développer le raisonnement." },
  { title: "Français — Grammaire et conjugaison", level: "primaire", yearId: "5-primaire", subject: "francais", language: "Français", price: 11.9, availability: "in_stock", bestSeller: true, description: "Règles simples, exemples et exercices pour maîtriser la grammaire et la conjugaison." },
  { title: "Arabe — Lecture et expression écrite", level: "primaire", yearId: "5-primaire", subject: "arabe", language: "Arabe", price: 10.9, availability: "in_stock", description: "Textes, questions de compréhension et activités de production écrite." },
  { title: "Éveil scientifique — Fiches de révision", level: "primaire", yearId: "5-primaire", subject: "eveil-scientifique", language: "Arabe", price: 9.5, availability: "out_of_stock", description: "Fiches de synthèse illustrées et exercices pour chaque thème de l'année." },
  { title: "Mathématiques — Réussir la 6ème", level: "primaire", yearId: "6-primaire", subject: "mathematiques", language: "Arabe", price: 14.5, availability: "in_stock", bestSeller: true, description: "Révisions complètes et sujets d'entraînement pour terminer le primaire en confiance." },
  { title: "Français — Compréhension et production écrite", level: "primaire", yearId: "6-primaire", subject: "francais", language: "Français", price: 12.9, availability: "in_stock", addedAt: "2026-11-02", description: "Textes variés, questionnaires et sujets de rédaction guidés." },

  // ---------- Collège ----------
  { title: "Mathématiques — Exercices et problèmes", level: "college", yearId: "7-college", subject: "mathematiques", language: "Français", price: 15.5, availability: "in_stock", description: "Exercices classés par difficulté, méthodes et rappels de cours." },
  { title: "Sciences de la vie et de la terre — Cahier d'exercices", level: "college", yearId: "7-college", subject: "sciences", language: "Arabe", price: 13.0, availability: "in_stock", description: "Schémas à compléter, exercices et bilans de chapitre." },
  { title: "Anglais — Workbook", level: "college", yearId: "8-college", subject: "anglais", language: "Anglais", price: 14.0, availability: "in_stock", description: "Grammaire, vocabulaire et compréhension écrite avec exercices variés." },
  { title: "Physique-Chimie — Exercices corrigés", level: "college", yearId: "8-college", subject: "physique", language: "Français", price: 14.9, availability: "low_stock", addedAt: "2026-10-25", description: "Exercices d'application et corrigés commentés pour comprendre chaque notion." },
  { title: "Mathématiques — Préparation au concours", level: "college", yearId: "9-college", subject: "mathematiques", language: "Français", price: 18.5, availability: "in_stock", bestSeller: true, description: "Sujets type, méthodes et révisions pour préparer l'examen de fin d'année." },
  { title: "Arabe — Textes et exercices", level: "college", yearId: "9-college", subject: "arabe", language: "Arabe", price: 13.5, availability: "in_stock", description: "Textes étudiés, questions de compréhension et grammaire." },
  { title: "Français — Révisions et sujets", level: "college", yearId: "9-college", subject: "francais", language: "Français", price: 15.0, availability: "in_stock", addedAt: "2026-10-30", description: "Fiches de révision et sujets corrigés de compréhension et de rédaction." },

  // ---------- Lycée ----------
  { title: "Mathématiques — Exercices et méthodes", level: "lycee", yearId: "1-secondaire", subject: "mathematiques", language: "Français", price: 19.5, availability: "in_stock", description: "Méthodes résumées et exercices progressifs pour réussir la première année du lycée." },
  { title: "Physique-Chimie — Cours et exercices", level: "lycee", yearId: "1-secondaire", subject: "physique", language: "Français", price: 18.0, availability: "in_stock", description: "Résumés de cours, exercices corrigés et travaux dirigés." },
  { title: "Mathématiques — Section Sciences", level: "lycee", yearId: "2-secondaire", sectionIds: ["sciences"], subject: "mathematiques", language: "Français", price: 20.5, availability: "in_stock", description: "Exercices et problèmes adaptés au programme de la section Sciences." },
  { title: "Informatique — Algorithmique et programmation", level: "lycee", yearId: "2-secondaire", sectionIds: ["technologies-informatique"], subject: "informatique", language: "Français", price: 21.0, availability: "low_stock", addedAt: "2026-10-18", description: "Algorithmes pas à pas et exercices de programmation corrigés." },
  { title: "Philosophie — Notions et dissertations", level: "lycee", yearId: "3-secondaire", sectionIds: ["lettres"], subject: "philosophie", language: "Arabe", price: 17.5, availability: "in_stock", description: "Notions clés expliquées simplement et exemples de dissertations." },
  { title: "Économie — Cours résumé et exercices", level: "lycee", yearId: "3-secondaire", sectionIds: ["economie-gestion"], subject: "economie", language: "Français", price: 18.9, availability: "in_stock", description: "Résumés de chapitres, schémas et exercices d'application." },
  { title: "Mathématiques — Bac Mathématiques : sujets corrigés", level: "lycee", yearId: "4-secondaire", sectionIds: ["mathematiques"], subject: "mathematiques", language: "Français", price: 24.5, availability: "in_stock", bestSeller: true, description: "Sujets type bac et corrigés détaillés pour la section Mathématiques." },
  { title: "Physique-Chimie — Bac Sciences expérimentales", level: "lycee", yearId: "4-secondaire", sectionIds: ["sciences-experimentales"], subject: "physique", language: "Français", price: 23.0, availability: "in_stock", addedAt: "2026-11-04", description: "Exercices de synthèse et sujets corrigés pour préparer le baccalauréat." },
  { title: "Sciences de la vie et de la terre — Bac", level: "lycee", yearId: "4-secondaire", sectionIds: ["sciences-experimentales"], subject: "sciences", language: "Français", price: 22.5, availability: "low_stock", description: "Synthèses de cours, schémas et sujets corrigés." },
  { title: "Anglais — Bac toutes sections", level: "lycee", yearId: "4-secondaire", subject: "anglais", language: "Anglais", price: 16.9, availability: "in_stock", bestSeller: true, description: "Reading, writing et grammaire avec sujets d'entraînement pour toutes les sections." },
  { title: "Gestion — Exercices corrigés Bac", level: "lycee", yearId: "4-secondaire", sectionIds: ["economie-gestion"], subject: "gestion", language: "Français", price: 21.5, availability: "in_stock", description: "Exercices de comptabilité et de gestion avec corrigés pas à pas." },
];

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const DEMO_BOOKS: Book[] = seeds.map((s, i) => ({
  ...s,
  id: `bk-${String(i + 1).padStart(3, "0")}`,
  slug: `${slugify(s.title)}-${s.yearId}`,
  author: null,
  publisher: null,
  edition: null,
  coverImage: null,
  addedAt: s.addedAt ?? "2026-09-01",
}));
