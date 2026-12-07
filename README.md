# Librairie Arij — Boutique en ligne de livres scolaires et parascolaires

Site e-commerce pour une librairie tunisienne : catalogue de livres parascolaires organisé selon le
**système scolaire tunisien** (primaire, collège, lycée), avec recherche guidée, panier, commande
sans compte, suivi et historique des commandes côté client, et un espace d'administration pour gérer
les livres et les commandes.

> Les données de démonstration (titres, prix, stocks) sont des exemples. Auteurs, éditeurs et
> éditions sont volontairement laissés vides : ils doivent provenir des informations vérifiées de la
> librairie avant la mise en ligne.

---

## ✨ Fonctionnalités

### Boutique publique
- **Catalogue organisé par le programme scolaire** : niveau → année → section → matière.
- **Recherche guidée** (`/` → « Trouver mes livres ») qui mène au bon livre en 3–4 étapes.
- **Catalogue filtrable et triable** (`/livres`) : niveau, année, section, matière, prix maximum,
  disponibilité, recherche texte, tri (pertinence, nouveautés, prix).
- **Fiche produit** (`/livres/[slug]`) avec détails, disponibilité et livres de la même année.
- **Couvertures 3D** : couverture CSS générée à partir des données du livre (pas d'images de stock),
  et visionneuse WebGL (Three.js) qui se manipule à la souris, au clavier ou au doigt.
- **Panier** persistant (`localStorage`) avec animation « vol vers le panier ».
- **Commande en 3 étapes** sans création de compte : coordonnées → livraison → paiement
  (à la livraison, en librairie ou virement bancaire).
- **Mes commandes** (`/mes-commandes`) : historique et suivi de chaque commande (statut, livres,
  totaux, livraison) sans compte à créer. La session client est ouverte avec le **téléphone + une
  référence de commande**, puis mémorisée dans un cookie signé.

### Espace d'administration (`/admin`)
- Connexion protégée par mot de passe et cookie de session signé.
- **Livres** : ajout, modification, masquage/suppression, édition rapide du stock, aperçu de couverture.
- **Commandes** : tableau de bord par statut, détail client, suivi d'état, note interne, liens
  d'appel / WhatsApp / e-mail, et **historique du client** (toutes ses autres commandes).
- Les changements de statut remettent/réservent automatiquement le stock.

---

## 🧱 Stack technique

| Domaine | Choix |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components) |
| Langage | TypeScript 5 |
| UI / styles | [Tailwind CSS 4](https://tailwindcss.com) + design tokens (`@theme`) |
| ORM / migrations | [Drizzle ORM](https://orm.drizzle.team) |
| Base de données | PostgreSQL ([Neon](https://neon.tech) / `pg`) ou **PGlite** embarquée en local |
| Validation | [Zod 4](https://zod.dev) |
| 3D | [Three.js](https://threejs.org) + `@react-three/fiber` + `@react-three/drei` |
| Icônes | [lucide-react](https://lucide.dev) |
| Polices | Lexend + Source Sans 3 via `next/font/google` |

---

## 🚀 Démarrage rapide

Prérequis : **Node.js 18.18+** (ou 20+).

```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier d'environnement
cp .env.example .env.local
#   puis renseigner ADMIN_PASSWORD et SESSION_SECRET (voir ci-dessous)

# 3. Lancer le serveur de développement
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

> **Sans `DATABASE_URL`**, le projet démarre avec une base PostgreSQL embarquée (PGlite) stockée dans
> `./.data`, migrée et remplie automatiquement avec le catalogue de démonstration au premier lancement.
> Aucune installation de PostgreSQL n'est nécessaire pour tester.

---

## ⚙️ Variables d'environnement

Copiez `.env.example` vers `.env.local` (local) et ajoutez les mêmes variables dans Vercel (production).

| Variable | Obligatoire | Description |
|---|---|---|
| `DATABASE_URL` | Non | Chaîne de connexion PostgreSQL (Neon → « Pooled connection »). Vide = base locale PGlite. |
| `ADMIN_PASSWORD` | Oui | Mot de passe de l'espace admin `/admin`. Utilisez un mot de passe long et unique en production. |
| `SESSION_SECRET` | Oui | Secret aléatoire d'au moins 32 caractères qui signe les cookies de session admin et client. |

Générer un secret :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

---

## 🗄️ Base de données

Le schéma (dans `db/schema.ts`) contient trois tables :

- **`books`** — le catalogue. Les prix sont stockés en **millimes** (entiers, `1 DT = 1000 millimes`)
  pour éviter les erreurs d'arrondi. `active = false` masque un livre sans le supprimer (les anciennes
  commandes restent lisibles).
- **`orders`** — les commandes : client, livraison, paiement, totaux, statut, note interne.
- **`order_items`** — lignes de commande, avec une **copie du titre et du prix au moment de la vente**.

### Mode local (développement)
La base PGlite est migrée et remplie automatiquement au démarrage (`db/index.ts`). Aucune action requise.

### Mode production (Neon / PostgreSQL)
1. Créez une base Neon et récupérez la chaîne de connexion **Pooled**.
2. Ajoutez `DATABASE_URL` dans Vercel (ou dans `.env.local`).
3. Les migrations s'appliquent automatiquement au build Vercel (script `vercel-build`), ou manuellement :

```bash
npm run db:migrate   # applique les migrations SQL dans ./drizzle
npm run db:seed      # remplit une base vide avec le catalogue de démonstration
```

> `npm run db:seed` sans `DATABASE_URL` : arrêtez `npm run dev` d'abord (la base PGlite ne s'ouvre
> que par un seul programme à la fois).

---

## 📜 Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Démarre le build de production |
| `npm run lint` | ESLint (config Next.js) |
| `npm run db:generate` | Génère une migration Drizzle depuis le schéma |
| `npm run db:migrate` | Applique les migrations SQL (`./drizzle`) |
| `npm run db:seed` | Remplit une base vide avec le catalogue de démo |
| `npm run vercel-build` | `db:migrate` puis `next build` (utilisé par Vercel) |

---

## 📂 Structure du projet

```
.
├── app/                       # Routes (App Router)
│   ├── layout.tsx             # Layout racine (polices, métadonnées, design tokens)
│   ├── globals.css            # Design tokens Tailwind + styles 3D/admin
│   ├── not-found.tsx          # Page 404
│   ├── proxy.ts               # Garde d'accès de /admin (cookie de session)
│   ├── (site)/                # Boutique publique
│   │   ├── page.tsx           # Accueil
│   │   ├── livres/            # Catalogue + fiche produit ([slug])
│   │   ├── panier/            # Panier
│   │   ├── commande/          # Finalisation de commande
│   │   └── mes-commandes/     # Historique client + suivi ([reference])
│   ├── api/orders/route.ts    # POST /api/orders
│   └── admin/                 # Espace d'administration (+ actions serveur)
├── components/
│   ├── ui/                    # Button, Logo, QuantityStepper
│   ├── layout/                # Header, Footer
│   ├── home/                  # Hero, BookFinder, LevelCards, BookShelf, WhyArij, HelpBand…
│   ├── books/                 # BookCover (3D CSS), BookViewer, BookCard, BookGrid, BookFan…
│   ├── catalog/               # CatalogView (filtres/tri)
│   ├── cart/                  # CartView, CheckoutForm, CartFlight, CheckoutSteps
│   ├── orders/                # OrderCard, OrderStatusBadge, OrderTimeline (suivi client)
│   ├── three/                 # Scènes WebGL (HeroBooksScene, BookViewerScene) + textures
│   ├── admin/                 # BookForm, OrderStatusPanel, StockForm, AdminNav…
│   └── providers/             # BooksProvider (contexte catalogue)
├── lib/
│   ├── curriculum.ts          # Structure du système scolaire tunisien (niveaux, années, sections, matières)
│   ├── catalog.ts             # Filtres/tri du catalogue (pur, réutilisable)
│   ├── store-config.ts        # Infos librairie, livraison, paiement, gouvernorats
│   ├── types.ts               # Types métier (Book, Availability, CartLine…)
│   ├── cart-store.ts          # État du panier (localStorage)
│   ├── orders.ts              # Client de soumission de commande
│   ├── format.ts / format-date.ts  # Prix (DT) et dates (Tunis)
│   ├── cover-style.ts         # Couleurs de couverture par matière
│   ├── hmac.ts                # Signature HMAC-SHA256 (Web Crypto), comparaison en temps constant
│   ├── auth-token.ts          # Jeton de session admin
│   ├── customer-token.ts      # Jeton de session client (numéro de téléphone)
│   ├── order-status.ts        # Statuts de commande
│   └── server/                # Accès données côté serveur (books, orders, auth, customer)
├── db/                        # Schéma Drizzle, connexion, seed
├── drizzle/                   # Migrations SQL
├── scripts/                   # migrate.ts, seed.ts
└── design-system/librairie-arij/MASTER.md   # Source de vérité du design
```

---

## 🧭 Routes principales

| Route | Description |
|---|---|
| `/` | Accueil : hero 3D, niveaux, recherche guidée, meilleures ventes, nouveautés |
| `/livres` | Catalogue filtrable et triable (filtres dans l'URL, partageables) |
| `/livres/[slug]` | Fiche produit + visionneuse 3D |
| `/panier` | Panier |
| `/commande` | Finalisation de commande (3 étapes) |
| `/mes-commandes` | Historique des commandes du client (téléphone + référence) |
| `/mes-commandes/[reference]` | Suivi d'une commande : étapes, livres, livraison, total |
| `POST /api/orders` | Création d'une commande (validation + prix recalculés côté serveur) |
| `/admin` | Tableau de bord des commandes |
| `/admin/livres` | Gestion du catalogue |
| `/admin/livres/nouveau`, `/admin/livres/[id]` | Ajout / modification d'un livre |
| `/admin/commandes/[id]` | Détail d'une commande + historique du client |
| `/admin/login` | Connexion admin |

---

## 🧾 Historique et suivi des commandes (client)

Il n'y a pas de comptes utilisateurs : le **numéro de téléphone** est l'identifiant du client, et un
cookie signé permet de retrouver son historique.

1. **À la commande** — `POST /api/orders` enregistre la commande puis pose le cookie `arij_client`
   (numéro signé, `httpOnly`, 60 jours). Le client voit donc son historique immédiatement après avoir
   commandé, et la référence est mémorisée dans `localStorage` pour préremplir le formulaire.
2. **Plus tard** — `/mes-commandes` demande le téléphone **et une référence de commande** (`ARJ-…`).
   La correspondance des deux ouvre la session ; une simple devinette de numéro ne suffit pas.
3. **Affichage** — la liste montre chaque commande (date, livres, total, badge de statut) avec sa
   frise de progression ; `/mes-commandes/[reference]` détaille une commande (étapes, livres, livraison,
   paiement, total).

Toutes les requêtes sont filtrées par le numéro du cookie : une commande appartenant à un autre
numéro répond `404` (aucune fuite d'information). Côté admin, la fiche d'une commande affiche
automatiquement l'**historique du client** (autres commandes passées avec le même numéro).

Réglages utiles : durée de session dans `lib/customer-token.ts` (`CUSTOMER_SESSION_DAYS`), règle
d'accès dans `app/(site)/mes-commandes/actions.ts`, requêtes dans `lib/server/orders.ts`
(`customerListOrders`, `customerGetOrder`, `adminCustomerOrders`).

---

## 🎨 Design system

Les règles de design (couleurs, typographie, composants, accessibilité) sont documentées dans
[`design-system/librairie-arij/MASTER.md`](design-system/librairie-arij/MASTER.md). Les tokens sont
définis dans `app/globals.css` (Tailwind v4 `@theme`) et partagés entre la boutique et l'admin.

Points clés :
- Palette orange (`--color-brand #C2410C`) + marine (`--color-ink #14213D`) sur fond crème.
- Polices **Lexend** (titres) et **Source Sans 3** (corps).
- Prix en dinars avec 3 décimales (`12,500 DT`), chiffres tabulaires.
- Mobile-first, accessibilité (contrastes, focus visible, cibles tactiles ≥ 44px,
  respect de `prefers-reduced-motion`).

---

## ⚙️ Configuration

### Infos de la librairie
`lib/store-config.ts` — nom, adresse, téléphone, e-mail, horaires, réseaux sociaux, modes de
livraison (`domicile`, `retrait`) et de paiement (`livraison`, `magasin`, `virement`). Les valeurs
marquées « À CONFIGURER » sont des exemples à remplacer avant la mise en ligne.

### Structure scolaire
`lib/curriculum.ts` — niveaux, années, sections du lycée et matières. À ajuster ici si le programme
officiel change.

### Catalogue de démonstration
`lib/demo-books.ts` — produits d'exemple insérés uniquement quand la base est vide.

---

## 🚢 Déploiement (Vercel)

1. Poussez le dépôt sur GitHub et importez-le dans Vercel.
2. Ajoutez les variables d'environnement (`ADMIN_PASSWORD`, `SESSION_SECRET`, `DATABASE_URL` de Neon).
3. Le build exécute automatiquement `npm run vercel-build` (migrations + build).
4. Après le premier déploiement, remplissez la base : `npm run db:seed` (avec `DATABASE_URL`).

`next.config.ts` déclare `serverExternalPackages: ["@electric-sql/pglite", "pg"]` afin que les
pilotes de base de données s'exécutent comme des paquets Node natifs et non bundlés.

---

## 🔐 Sécurité

- **Admin** : cookie `httpOnly` + `Secure` (en production) signé en **HMAC-SHA256** (Web Crypto),
  durée de session 12 h, comparaison en temps constant des mots de passe, délai anti-force brute.
- **Accès** : `proxy.ts` redirige vers `/admin/login` tout visiteur sans session valide.
- **Session client** : jeton HMAC `numéro.expiration` (60 jours, `httpOnly`, `SameSite=Lax`) ; elle ne
  s'ouvre qu'avec un numéro **et** une référence de commande correspondants, et chaque lecture est
  refiltrée par le numéro signé. Les deux journaux partagent le même `SESSION_SECRET` (`lib/hmac.ts`).
- **Commandes** : les prix sont recalculés côté serveur (jamais depuis le navigateur), le stock est
  réservé **atomiquement** dans une transaction, et les entrées sont validées avec Zod.

---

## 📝 Notes

- Le projet a été généré avec `create-next-app` puis entièrement remplacé.
- Ce dépôt ne contient **pas** de fichier de licence ni de tests automatisés pour l'instant.
