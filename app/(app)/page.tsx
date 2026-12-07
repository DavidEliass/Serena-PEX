import { getStorefrontProducts } from "@/lib/products";
import { getHeroBanner } from "@/lib/store-settings";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, heroBanner] = await Promise.all([
    getStorefrontProducts(),
    getHeroBanner(),
  ]);

  return (
    <HomeClient
      products={products}
      heroImageSrc={heroBanner.src}
      heroImageAlt={heroBanner.alt}
    />
  );
}
