import { getPayload } from "payload";
import config from "@payload-config";
import type { Product, Media, Category, Size } from "../payload/payload-types";
import { formatCurrency } from "./checkout";

export interface StorefrontProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  image: string;
  hoverImage?: string;
  price: number;
  formattedPrice: string;
  color: string;
  sizes: string[];
  stockBySize: Record<string, number>;
  maxInstallments: number;
}

function getMediaUrl(
  media: number | string | Media | null | undefined,
): string {
  if (!media || typeof media !== "object") return "/placeholder-product.png";
  return media.url || "/placeholder-product.png";
}

function normalizeProduct(doc: Product): StorefrontProduct {
  const images = (doc.images ?? [])
    .map((item) => getMediaUrl(item.image))
    .filter(Boolean);

  const stockBySize: Record<string, number> = {};
  const availableSizes: string[] = [];

  for (const item of doc.sizes ?? []) {
    const sizeDoc =
      item.size && typeof item.size === "object"
        ? (item.size as Size & {
            label?: string;
            name?: string;
            title?: string;
          })
        : null;

    const label =
      sizeDoc?.title ||
      sizeDoc?.name ||
      sizeDoc?.label ||
      (typeof item.size === "string" || typeof item.size === "number"
        ? String(item.size)
        : "");

    if (!label) continue;

    const stock = Math.max(0, Number(item.stock ?? 0));
    stockBySize[label] = stock;

    if (stock > 0) {
      availableSizes.push(label);
    }
  }

  const categoryDoc =
    doc.category && typeof doc.category === "object"
      ? (doc.category as Category & { name?: string })
      : null;

  const categoryName = categoryDoc?.title || categoryDoc?.name || "";

  const id = String(doc.id);

  return {
    id,
    name: doc.title,
    slug: doc.slug || id,
    category: categoryName,
    description: doc.description,
    image: images[0] || "/placeholder-product.png",
    hoverImage: images[1],
    price: doc.price,
    formattedPrice: formatCurrency(doc.price),
    color: doc.colors?.[0]?.name || "Padrão",
    sizes: availableSizes,
    stockBySize,
    maxInstallments:
      "maxInstallments" in doc && typeof doc.maxInstallments === "number"
        ? doc.maxInstallments
        : 6,
  };
}

export async function getStorefrontProducts(): Promise<StorefrontProduct[]> {
  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "products",
    depth: 2,
    limit: 100,
    sort: "-createdAt",
  });

  return result.docs.map(normalizeProduct);
}
