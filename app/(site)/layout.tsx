import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BooksProvider } from "@/components/providers/BooksProvider";
import { CartFlight } from "@/components/cart/CartFlight";
import { getShopBooks } from "@/lib/server/books";

/** Public shop: header, footer and the catalogue shared with client components. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const books = await getShopBooks();
  return (
    <BooksProvider books={books}>
      <Header />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartFlight />
    </BooksProvider>
  );
}
