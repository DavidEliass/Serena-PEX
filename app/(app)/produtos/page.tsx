import type { Metadata } from "next";
import { ProductCatalog } from "@/components/product-catalog";
import { getStorefrontProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Todos os produtos — Serena",
  description: "Explore todas as peças disponíveis na coleção Serena.",
};


export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getStorefrontProducts();

  return <ProductCatalog products={products} />;
}
