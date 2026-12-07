import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontProducts } from "@/lib/products";
import { ProductDetailClient } from "@/components/product-detail-preview";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getStorefrontProducts();
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();

  const product = products.find(
    (item) =>
      item.slug.toLowerCase() === normalizedSlug ||
      String(item.id).toLowerCase() === normalizedSlug,
  );

  if (!product) {
    return {
      title: "Peça não encontrada",
    };
  }

  return {
    title: product.name,
    description: product.description || `Detalhes de ${product.name}.`,
  };
}

export default async function ProductDetailed({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await getStorefrontProducts();
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();

  const product = products.find(
    (item) =>
      item.slug.toLowerCase() === normalizedSlug ||
      String(item.id).toLowerCase() === normalizedSlug,
  );

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}