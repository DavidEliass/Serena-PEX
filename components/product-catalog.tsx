"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { StorefrontProduct } from "@/lib/products";
import { NavComponent } from "./navigation/navComponent";
import {
  QuickAddBar,
  type QuickAddProduct,
} from "@/components/QuickAddBar/QuickAddBar";
import { SizePickerModal } from "@/components/SizePickerModal/SizePickerModal";
import Footer from "./footer";

type SortOrder = "featured" | "price-low" | "price-high";

function normalizeText(value?: string | null): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("pt-BR");
}

function normalizeCategoryKey(value?: string | null): string {
  const clean = normalizeText(value);
  if (!clean || clean === "todos") return clean;

  if (clean.endsWith("oes")) return `${clean.slice(0, -3)}ao`;
  if (clean.endsWith("aes")) return `${clean.slice(0, -3)}ao`;
  if (clean.endsWith("is")) return `${clean.slice(0, -2)}il`;
  if (clean.endsWith("s")) return clean.slice(0, -1);

  return clean;
}

function getProductHref(product: StorefrontProduct): string {
  const identifier = product.slug?.trim() || String(product.id);
  return `/produtos/${encodeURIComponent(identifier)}`;
}

export function ProductCatalog({
  products,
}: {
  products: StorefrontProduct[];
}) {
  const searchParams = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string>("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [sizeModalProduct, setSizeModalProduct] =
    useState<QuickAddProduct | null>(null);

  const categories = useMemo(() => {
    const defaults = [
      "Todos",
      "Blusas",
      "Calças",
      "Saias",
      "Vestidos",
      "Conjuntos",
    ];
    const map = new Map<string, string>();

    for (const item of defaults) {
      map.set(normalizeCategoryKey(item), item);
    }

    for (const product of products) {
      if (product.category) {
        const key = normalizeCategoryKey(product.category);
        if (!map.has(key)) {
          map.set(key, product.category.trim());
        }
      }
    }

    return Array.from(map.values());
  }, [products]);

  useEffect(() => {
    const rawCategory = searchParams?.get("categoria");
    if (!rawCategory) {
      setActiveCategory("Todos");
      return;
    }

    const incomingKey = normalizeCategoryKey(rawCategory);
    if (!incomingKey || incomingKey === "todos") {
      setActiveCategory("Todos");
      return;
    }

    const matchedCategory = categories.find(
      (item) => normalizeCategoryKey(item) === incomingKey,
    );

    setActiveCategory(matchedCategory ?? rawCategory.trim());
  }, [searchParams, categories]);

  const visibleProducts = useMemo(() => {
    const selectedCategoryKey = normalizeCategoryKey(activeCategory);
    const searchTokens = normalizeText(searchTerm).split(/\s+/).filter(Boolean);

    const filtered = products.filter((product) => {
      const productCategoryKey = normalizeCategoryKey(product.category);
      const textBlob = normalizeText(
        [
          product.name,
          product.description,
          product.category,
          product.color,
          product.slug,
          ...(product.sizes ?? []),
        ].join(" "),
      );

      const matchesCategory =
        !selectedCategoryKey ||
        selectedCategoryKey === "todos" ||
        productCategoryKey === selectedCategoryKey ||
        (!productCategoryKey && textBlob.includes(selectedCategoryKey));

      const matchesSearch =
        searchTokens.length === 0 ||
        searchTokens.every((token) => textBlob.includes(token));

      return matchesCategory && matchesSearch;
    });

    if (sortOrder === "price-low") {
      return [...filtered].sort((first, second) => first.price - second.price);
    }

    if (sortOrder === "price-high") {
      return [...filtered].sort((first, second) => second.price - first.price);
    }

    return filtered;
  }, [products, activeCategory, searchTerm, sortOrder]);

  return (
    <main className="product-preview catalog-page">
      <NavComponent />

      <div className="product-breadcrumb">
        <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
          Início
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">
          {activeCategory === "Todos" ? "Todos os produtos" : activeCategory}
        </span>
      </div>

      <section className="catalog-intro" aria-labelledby="catalog-title">
        <div>
          <h1 id="catalog-title">
            Encontre seu <em>ritmo.</em>
          </h1>
          <p className="catalog-description">
            Peças feitas para acompanhar a vida real. Explore a coleção
            completa, escolha com calma e encontre o que combina com você.
          </p>
        </div>
        <p className="catalog-count" aria-live="polite">
          <span>{visibleProducts.length.toString().padStart(2, "0")}</span>
          {"\u00a0"}
          {visibleProducts.length === 1
            ? "peça disponível"
            : "peças disponíveis"}
        </p>
      </section>

      <section className="catalog-content" aria-label="Produtos disponíveis">
        <div className="catalog-toolbar">
          <div
            className="catalog-filters"
            role="group"
            aria-label="Filtrar produtos por categoria"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                className={activeCategory === category ? "is-active" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <label className="catalog-search">
            <Search aria-hidden="true" />
            <span className="sr-only">Buscar produtos</span>
            <input
              type="search"
              placeholder="Buscar uma peça"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>

          <label className="catalog-sort">
            <SlidersHorizontal aria-hidden="true" />
            <span className="sr-only">Ordenar produtos</span>
            <select
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value as SortOrder)
              }
            >
              <option value="featured">Destaques</option>
              <option value="price-low">Menor preço</option>
              <option value="price-high">Maior preço</option>
            </select>
            <ArrowDown aria-hidden="true" />
          </label>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="catalog-grid">
            {visibleProducts.map((product) => {
              const installments =
                product.maxInstallments > 0 ? product.maxInstallments : 6;
              const installmentValue = product.price / installments;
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
                <article className="catalog-card" key={product.id}>
                  <div className="catalog-card-image">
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
                        alt={`${product.name}, ${product.description}`}
                        fill
                        sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 30vw"
                      />
                      <div className="catalog-card-overlay" />
                      <div className="catalog-card-caption">
                        <span>
                          {product.category || "Coleção"} <i>·</i>{" "}
                          {product.color}
                        </span>
                        <h2>{product.name}</h2>
                      </div>
                      {/* <span className="catalog-card-arrow" aria-hidden="true">
                        <ArrowUpRight />
                      </span> */}
                    </Link>

                    <div
                      onClick={(event) => event.stopPropagation()}
                      onPointerDown={(event) => event.stopPropagation()}
                    >
                      {/* <QuickAddBar
                        product={quickAddProduct}
                        onOpenSizeModal={(selected) =>
                          setSizeModalProduct(selected)
                        }
                      /> */}
                    </div>
                  </div>

                  <Link
                    href={productHref}
                    className="catalog-card-meta"
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    <div className="catalog-card-price-group">
                      <div className="catalog-card-price">
                        <span className="currency">R$</span>
                        <strong>
                          {product.price.toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </strong>
                      </div>
                      <span className="catalog-card-installments">
                        ou {installments}x de{" "}
                        {installmentValue.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}{" "}
                        sem juros
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="catalog-empty" role="status">
            <p className="product-kicker">NENHUMA PEÇA ENCONTRADA</p>
            <h2>Vamos tentar outro caminho?</h2>
            <p>Altere a categoria ou busque por outro nome ou material.</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("Todos");
                setSearchTerm("");
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}
      </section>

      <SizePickerModal
        product={sizeModalProduct}
        onClose={() => setSizeModalProduct(null)}
      />

      <Footer />
    </main>
  );
}
