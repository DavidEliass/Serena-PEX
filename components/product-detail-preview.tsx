"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Minus,
  Plus,
  Star,
} from "lucide-react";
import type { StorefrontProduct } from "@/lib/products";
import { NavComponent } from "@/components/navigation/navComponent";
import Footer from "@/components/footer";
import { useBag } from "@/contexts/BagContext";

export function ProductDetailClient({
  product,
}: {
  product: StorefrontProduct;
}) {
  const { items, addItem, openBag } = useBag();

  const gallery = useMemo(() => {
    const list: { src: string; alt: string }[] = [];

    if (product.image) {
      list.push({
        src: product.image,
        alt: `${product.name} — vista principal`,
      });
    }

    if (product.hoverImage && product.hoverImage !== product.image) {
      list.push({
        src: product.hoverImage,
        alt: `${product.name} — vista alternativa`,
      });
    }

    if (list.length === 0) {
      list.push({
        src: "/atelier-hero.png",
        alt: product.name,
      });
    }

    return list;
  }, [product]);

  const availableSizes = useMemo(() => product.sizes ?? [], [product.sizes]);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(
    availableSizes[0] ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [isSaved, setIsSaved] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    setActiveImage(0);
    setSelectedSize(availableSizes[0] ?? null);
    setQuantity(1);
    setFeedback("");
  }, [product.id, availableSizes]);

  const colorLabel = product.color?.trim() || "Padrão";

  const selectedSizeStock = useMemo(() => {
    if (!selectedSize || !product.stockBySize) return undefined;
    const raw = product.stockBySize[selectedSize];
    return typeof raw === "number" && !Number.isNaN(raw) ? raw : undefined;
  }, [selectedSize, product.stockBySize]);

  const quantityInBag = useMemo(() => {
    if (!selectedSize) return 0;
    return (
      items.find(
        (item) =>
          String(item.id) === String(product.id) &&
          item.size === selectedSize &&
          item.color === colorLabel,
      )?.quantity ?? 0
    );
  }, [items, product.id, selectedSize, colorLabel]);

  const remainingStock =
    typeof selectedSizeStock === "number"
      ? Math.max(0, selectedSizeStock - quantityInBag)
      : undefined;

  const isOutOfStock =
    typeof selectedSizeStock === "number" && selectedSizeStock <= 0;

  const isAtMaxBagStock =
    typeof remainingStock === "number" && remainingStock <= 0;

  const maxSelectableQuantity =
    typeof remainingStock === "number"
      ? Math.max(1, remainingStock)
      : 10;

  useEffect(() => {
    setQuantity((current) => Math.min(Math.max(1, current), maxSelectableQuantity));
  }, [maxSelectableQuantity]);

  const installments =
    product.maxInstallments && product.maxInstallments > 0
      ? product.maxInstallments
      : 6;
  const installmentValue = product.price / installments;

  function handleIncreaseQuantity() {
    if (isAtMaxBagStock) {
      setFeedback(
        `Limite de ${selectedSizeStock} unidade(s) atingido para o tamanho ${selectedSize}.`,
      );
      return;
    }

    setQuantity((current) => Math.min(current + 1, maxSelectableQuantity));
    setFeedback("");
  }

  function handleDecreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
    setFeedback("");
  }

  function addToBag() {
    if (!selectedSize) {
      setFeedback("Escolha um tamanho para continuar.");
      return;
    }

    if (isOutOfStock) {
      setFeedback(`O tamanho ${selectedSize} está esgotado no momento.`);
      return;
    }

    if (isAtMaxBagStock) {
      setFeedback(
        `Você já adicionou o estoque máximo disponível (${selectedSizeStock}) para o tamanho ${selectedSize}.`,
      );
      return;
    }

    const qtyToAdd = Math.min(quantity, maxSelectableQuantity);

    addItem({
      id: product.id,
      name: product.name,
      color: colorLabel,
      size: selectedSize,
      price: product.price,
      quantity: qtyToAdd,
      image: gallery[0].src,
      maxStock: selectedSizeStock,
      maxInstallments: installments,
    });

    setFeedback(
      `${qtyToAdd} ${qtyToAdd === 1 ? "peça adicionada" : "peças adicionadas"} à sacola.`,
    );
    openBag();
  }

  const currentSlide = gallery[activeImage] ?? gallery[0];

  return (
    <main className="product-preview">
      <NavComponent />

      <div className="product-breadcrumb">
        <a className="product-back-link" href="/produtos">
          <ArrowLeft aria-hidden="true" /> Voltar à coleção
        </a>

        <a href="/">Início</a>
        <span aria-hidden="true">/</span>
        <a href="/produtos">Produtos</a>
        {product.category && (
          <>
            <span aria-hidden="true">/</span>
            <span>{product.category}</span>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </div>

      <section className="product-detail-grid" aria-labelledby="product-title">
        <div className="product-gallery">
          <div className="product-gallery-main">
            <Image
              src={currentSlide.src}
              alt={currentSlide.alt}
              fill
              loading="eager"
              sizes="(max-width: 760px) 100vw, 56vw"
              className="product-main-image"
            />
            <span className="product-image-index">
              0{activeImage + 1} <i>/</i> 0{gallery.length}
            </span>
          </div>

          {gallery.length > 1 && (
            <div
              className="product-thumbnails"
              role="group"
              aria-label={`Fotos de ${product.name}`}
            >
              {gallery.map((image, index) => (
                <button
                  className={`product-thumbnail${activeImage === index ? " is-active" : ""}`}
                  type="button"
                  key={`${image.src}-${index}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Ver foto ${index + 1}: ${image.alt}`}
                  aria-pressed={activeImage === index}
                >
                  <Image src={image.src} alt="" fill sizes="90px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-information">
          <h1 id="product-title">{product.name}</h1>

          <div
            className="product-rating"
            aria-label="Avaliação 4,9 de 5 por 28 avaliações"
          >
            <span className="product-rating-stars" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} fill="currentColor" />
              ))}
            </span>
            <strong>4,9</strong>
            <a href="#avaliacoes">28 avaliações</a>
          </div>

          <div className="product-price-row">
            <strong>
              {product.price.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
          </div>
          <p className="product-installments">
            ou {installments}x de{" "}
            {installmentValue.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}{" "}
            sem juros
          </p>

          {product.description && (
            <p className="product-description">{product.description}</p>
          )}

          <div className="product-color-row">
            <span>
              Cor <strong>{colorLabel}</strong>
            </span>
          </div>

          <div className="product-size-heading">
            <span>
              Tamanho <strong>{selectedSize ? `· ${selectedSize}` : ""}</strong>
            </span>
            {typeof selectedSizeStock === "number" && (
              <small className="product-stock-hint">
                {selectedSizeStock <= 0
                  ? "Esgotado"
                  : selectedSizeStock <= 3
                    ? `Apenas ${selectedSizeStock} disponíveis`
                    : `${selectedSizeStock} disponíveis`}
              </small>
            )}
          </div>

          <div
            className="product-size-list"
            role="group"
            aria-label="Selecione um tamanho"
          >
            {availableSizes.map((size) => {
              const rawStock = product.stockBySize?.[size];
              const sizeUnavailable =
                typeof rawStock === "number" && rawStock <= 0;

              return (
                <button
                  type="button"
                  key={size}
                  disabled={sizeUnavailable}
                  onClick={() => {
                    setSelectedSize(size);
                    setFeedback("");
                  }}
                  aria-pressed={selectedSize === size}
                  className={`${selectedSize === size ? "is-selected" : ""} ${
                    sizeUnavailable ? "is-unavailable" : ""
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <div className="product-purchase-row">
            <div className="product-quantity" aria-label="Quantidade">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                disabled={quantity <= 1}
                onClick={handleDecreaseQuantity}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-live="polite">{quantity}</output>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                disabled={
                  isOutOfStock ||
                  isAtMaxBagStock ||
                  quantity >= maxSelectableQuantity
                }
                onClick={handleIncreaseQuantity}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className="product-add-button"
              disabled={isOutOfStock || isAtMaxBagStock}
              onClick={addToBag}
            >
              <span>
                {isOutOfStock
                  ? "Esgotado"
                  : isAtMaxBagStock
                    ? "Máximo na sacola"
                    : "Adicionar à sacola"}
              </span>
              <ArrowRight aria-hidden="true" />
            </button>

            <button
              className={`product-favorite${isSaved ? " is-saved" : ""}`}
              type="button"
              aria-label={
                isSaved ? "Remover dos favoritos" : "Adicionar aos favoritos"
              }
              aria-pressed={isSaved}
              onClick={() => setIsSaved((saved) => !saved)}
            >
              <Heart aria-hidden="true" />
            </button>
          </div>

          <p className="product-feedback" role="status" aria-live="polite">
            {feedback}
          </p>

          <div className="product-accordions">
            <details id="guia-de-tamanhos">
              <summary>
                Guia de tamanhos <Plus aria-hidden="true" />
              </summary>
              <p>
                Modelagem confortável. Escolha seu tamanho habitual. Se preferir
                um caimento mais amplo, considere um tamanho acima.
              </p>
            </details>
            <details>
              <summary>
                Entrega e trocas <Plus aria-hidden="true" />
              </summary>
              <p>
                Você pode solicitar a troca em até 30 dias após o recebimento.
                Nossa equipe está aqui para ajudar no atendimento da loja.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="product-story" aria-labelledby="product-story-title">
        <div>
          <span className="product-kicker">MENOS, MAS MELHOR</span>
          <h2 id="product-story-title">
            A beleza do que
            <br />
            <em>permanece.</em>
          </h2>
        </div>
        <p>
          Matérias escolhidas com cuidado. Produção local, em pequenos lotes.
          Cada peça foi desenhada para ganhar histórias com o tempo — e
          continuar sendo favorita, estação após estação.
        </p>
      </section>

      <section
        className="product-reviews"
        id="avaliacoes"
        aria-label="Avaliação de clientes"
      >
        <div>
          <span className="product-kicker">A EXPERIÊNCIA DE QUEM VESTE</span>
          <h2>Feito para ficar.</h2>
        </div>
        <blockquote>
          <span className="product-rating-stars" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} fill="currentColor" />
            ))}
          </span>
          <p>
            “O caimento é impecável e o tecido tem uma textura linda. É aquele
            tipo de peça que a gente sabe que vai usar por muitos anos.”
          </p>
          <cite>Ana M.</cite>
        </blockquote>

        <span className="product-review-score">
          4,9<small>de 5 · 28 avaliações</small>
        </span>
      </section>

      <Footer />
    </main>
  );
}