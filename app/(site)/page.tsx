import { Hero } from "@/components/home/Hero";
import { LevelCards } from "@/components/home/LevelCards";
import { BookFinder } from "@/components/home/BookFinder";
import { BookShelf } from "@/components/home/BookShelf";
import { WhyArij } from "@/components/home/WhyArij";
import { HelpBand } from "@/components/home/HelpBand";
import { bestSellers, newArrivals } from "@/lib/catalog";
import { getShopBooks } from "@/lib/server/books";

export default async function HomePage() {
  const books = await getShopBooks();
  const best = bestSellers(books, 4);
  const fresh = newArrivals(books, 4);
  return (
    <>
      <Hero books={books} />
      <LevelCards books={books} />
      <BookFinder />
      {best.length > 0 && (
        <BookShelf id="best-sellers" eyebrow="Les plus demandés" title="Meilleures ventes" books={best} moreHref="/livres" tinted />
      )}
      {fresh.length > 0 && (
        <BookShelf id="nouveautes" eyebrow="Fraîchement arrivés" title="Nouveautés" books={fresh} moreHref="/livres?tri=nouveautes" />
      )}
      <WhyArij />
      <HelpBand />
    </>
  );
}
