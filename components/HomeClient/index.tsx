"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { StorefrontProduct } from "@/lib/products";
import { NavComponent } from "@/components/navigation/navComponent";
import FaqComponent from "@/components/faq/faq-component";
import Feedback from "@/components/feedback";
import Footer from "@/components/footer";
import {
  QuickAddBar,
  type QuickAddProduct,
} from "@/components/QuickAddBar/QuickAddBar";
import { SizePickerModal } from "@/components/SizePickerModal/SizePickerModal";
import { HeroComponent } from "@/components/Hero";

function getProductHref(product: StorefrontProduct): string {
  const identifier = product.slug?.trim() || String(product.id);
  return `/produtos/${encodeURIComponent(identifier)}`;
}

function SectionHeading({
  eyebrow,
  title,
  link,
}: {
  eyebrow: string;
  title: string;
  link?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {link && (
        <Link className="text-link" href="/produtos">
          {link}
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

export default function HomeClient({
  products,
  heroImageSrc,
  heroImageAlt,
}: {
  products: StorefrontProduct[];
  heroImageSrc?: string;
  heroImageAlt?: string;
}) {
  const [sizeModalProduct, setSizeModalProduct] =
    useState<QuickAddProduct | null>(null);

  return (
    <main>
      <NavComponent />

      <HeroComponent
        imageSrc={heroImageSrc}
        imageAlt={heroImageAlt}
      ></HeroComponent>

      <section className="products-section section-shell" id="novidades">
        <SectionHeading
          eyebrow="ESCOLHAS DA ESTAÇÃO"
          title="Feitas para ficar."
          link="Ver todas as peças"
        />
        <div className="product-grid">
          {products.map((product, index) => {
            const productHref = getProductHref(product);
            const quickAddProduct: QuickAddProduct = {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              color: product.color,
              sizes: product.sizes,
              stockBySize: product.stockBySize,
              maxInstallments: product.maxInstallments,
            };

            return (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  <Link
                    href={productHref}
                    aria-label={`Ver detalhes de ${product.name}`}
                    style={{
                      color: "inherit",
                      textDecoration: "none",
                      display: "contents",
                    }}
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 600px) 50vw, (max-width: 1000px) 25vw, 22vw"
                      className="product-image"
                    />

                    {product.hoverImage && (
                      <Image
                        src={product.hoverImage}
                        alt=""
                        aria-hidden="true"
                        fill
                        sizes="(max-width: 600px) 50vw, (max-width: 1000px) 25vw, 22vw"
                        className="product-image product-image--hover"
                      />
                    )}
                    {index === 0 && (
                      <span className="product-tag">MAIS AMADO</span>
                    )}
                  </Link>

                  <div
                    onClick={(event) => event.stopPropagation()}
                    onPointerDown={(event) => event.stopPropagation()}
                  >
                    <QuickAddBar
                      product={quickAddProduct}
                      onOpenSizeModal={(selectedProduct) =>
                        setSizeModalProduct(selectedProduct)
                      }
                    />
                  </div>
                </div>

                <Link
                  href={productHref}
                  style={{
                    color: "inherit",
                    textDecoration: "none",
                    display: "contents",
                  }}
                >
                  <div className="product-meta">
                    <div>
                      <h3>{product.name}</h3>
                      <p className="descriptionCard">{product.description}</p>
                    </div>
                    <span className="product-price">
                      {product.formattedPrice}
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <SizePickerModal
        product={sizeModalProduct}
        onClose={() => setSizeModalProduct(null)}
      />

      <Feedback />
      <FaqComponent />
      <Footer />
    </main>
  );
}
