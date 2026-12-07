"use client";

import { useEffect, useState } from "react";
import { useBag } from "@/contexts/BagContext";
import { formatCurrency } from "@/lib/checkout";
import "./style.css";

const DEFAULT_SIZES = ["36", "38", "40", "42"];

export interface SizePickerProduct {
  id: string;
  name: string;
  price: number;
  image?: string;
  color?: string;
  sizes?: string[] | string;
  stockBySize?: Record<string, number>;
  maxInstallments?: number;
}

interface SizePickerModalProps {
  product: SizePickerProduct | null;
  onClose: () => void;
}

function normalizeSizes(rawSizes: unknown): string[] {
  if (Array.isArray(rawSizes)) {
    return rawSizes.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof rawSizes === "string") {
    const trimmed = rawSizes.trim();
    if (!trimmed) return [];
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return trimmed.match(/PP|GG|\d+|[PMG]/gi) ?? [trimmed];
  }
  return [];
}

export function SizePickerModal({ product, onClose }: SizePickerModalProps) {
  const { addItem, openBag } = useBag() as {
    addItem: (item: {
      id: string;
      name: string;
      price: number;
      image: string;
      color: string;
      size: string;
      quantity: number;
      maxStock?: number;
      maxInstallments?: number;
    }) => void;
    openBag?: () => void;
  };

  // Estados para animar entrada e saída suavemente
  const [renderedProduct, setRenderedProduct] =
    useState<SizePickerProduct | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setRenderedProduct(product);

      const parsed = normalizeSizes(product.sizes);
      const availableSizes = parsed.length ? parsed : DEFAULT_SIZES;

      const firstInStock =
        availableSizes.find((size) => {
          const stock = product.stockBySize?.[size];
          return typeof stock !== "number" || stock > 0;
        }) ?? null;

      setSelectedSize(firstInStock);

      const raf = requestAnimationFrame(() => {
        setIsOpen(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    setIsOpen(false);
    const timer = setTimeout(() => {
      setRenderedProduct(null);
      setSelectedSize(null);
    }, 260);

    return () => clearTimeout(timer);
  }, [product]);

  useEffect(() => {
    if (!renderedProduct) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [renderedProduct, onClose]);

  if (!renderedProduct) return null;

  const activeProduct = renderedProduct;
  const parsedSizes = normalizeSizes(activeProduct.sizes);
  const sizes = parsedSizes.length ? parsedSizes : DEFAULT_SIZES;
  const resolvedColor = activeProduct.color?.trim() || "Padrão";

  const sizeStock = selectedSize
    ? activeProduct.stockBySize?.[selectedSize]
    : undefined;
  const isSelectedUnavailable = typeof sizeStock === "number" && sizeStock <= 0;

  const handleConfirm = () => {
    if (!selectedSize || isSelectedUnavailable) return;

    addItem({
      id: activeProduct.id,
      name: activeProduct.name,
      price: activeProduct.price,
      image: activeProduct.image || "/placeholder-product.png",
      color: resolvedColor,
      size: selectedSize,
      quantity: 1,
      maxStock: typeof sizeStock === "number" ? sizeStock : undefined,
      maxInstallments: activeProduct.maxInstallments,
    });

    onClose();
    openBag?.();
  };

  return (
    <div
      className={`size-picker-backdrop ${isOpen ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Selecionar tamanho para ${activeProduct.name}`}
      onClick={onClose}
    >
      <div className="size-picker-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="size-picker-header">
          <div className="size-picker-product-meta">
            {activeProduct.image && (
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="size-picker-thumb"
              />
            )}
            <div>
              <h3 className="size-picker-title">{activeProduct.name}</h3>
              <p className="size-picker-price">
                {formatCurrency(activeProduct.price)}
              </p>
              <span className="size-picker-color">Cor: {resolvedColor}</span>
            </div>
          </div>

          <button
            type="button"
            className="size-picker-close"
            onClick={onClose}
            aria-label="Fechar seleção de tamanho"
          >
            ✕
          </button>
        </div>

        <p className="size-picker-label">Escolha o tamanho</p>

        <div className="size-picker-grid">
          {sizes.map((size) => {
            const stock = activeProduct.stockBySize?.[size];
            const unavailable = typeof stock === "number" && stock <= 0;
            const isSelected = selectedSize === size;

            return (
              <button
                key={size}
                type="button"
                disabled={unavailable}
                className={`size-picker-option ${isSelected ? "is-selected" : ""}`}
                onClick={() => setSelectedSize(size)}
              >
                {size}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="size-picker-submit"
          disabled={!selectedSize || isSelectedUnavailable}
          onClick={handleConfirm}
        >
          Adicionar à sacola
        </button>
      </div>
    </div>
  );
}
