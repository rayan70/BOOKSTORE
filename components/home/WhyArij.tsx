import { Library, PackageCheck, Search, Tags } from "lucide-react";

const POINTS = [
  { icon: Library, title: "Classés selon le système scolaire", text: "Primaire, collège, lycée : chaque livre est rangé par année, section et matière." },
  { icon: Search, title: "Trouvés en quelques clics", text: "La recherche guidée vous mène au bon livre sans menus compliqués." },
  { icon: Tags, title: "Des prix abordables", text: "Des livres de qualité à prix justes, affichés clairement en dinars." },
  { icon: PackageCheck, title: "Commande simple", text: "Livraison partout en Tunisie ou retrait en librairie, paiement à la livraison." },
];

export function WhyArij() {
  return (
    <section aria-labelledby="why-title" className="container-page py-14 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand">Pourquoi nous choisir</p>
        <h2 id="why-title" className="mt-1 text-2xl font-bold sm:text-3xl">
          Pourquoi Librairie Arij ?
        </h2>
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="reveal rounded-2xl border border-line bg-card p-6 shadow-sm transition-shadow duration-200 hover:shadow-md">
            <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-strong">
              <Icon aria-hidden className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-semibold">{title}</h3>
            <p className="mt-1.5 text-ink-muted">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
