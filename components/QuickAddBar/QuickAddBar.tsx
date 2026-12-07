"use client";

import { useState } from "react";
import { useBag } from "@/contexts/BagContext";
import "./style.css";

export interface QuickAddProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  color?: string;
  sizes?: string[];
  stockBySize?: Record<string, number>;
  maxInstallments?: number;
}

export function QuickAddBar({
  product,
  onOpenSizeModal,
}: {
  product: QuickAddProduct;
  onOpenSizeModal?: (product: QuickAddProduct) => void;
}) {
  const { addItem } = useBag();
  const [selectingSize, setSelectingSize] = useState(false);

  const sizes = product.sizes ?? ["36", "38", "40", "42"];

  function handleSelectSize(e: React.MouseEvent, size: string) {
    e.preventDefault();
    e.stopPropagation();

    const sizeStock = product.stockBySize?.[size];
    if (typeof sizeStock === "number" && sizeStock <= 0) {
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      color: product.color ?? "Padrão",
      size,
      price: product.price,
      quantity: 1,
      image: product.image,
      maxStock: typeof sizeStock === "number" ? sizeStock : undefined,
      maxInstallments: product.maxInstallments,
    });

    setSelectingSize(false);
  }

  function handleInitialClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 700px)").matches;

    if (isMobile && onOpenSizeModal) {
      onOpenSizeModal(product);
      return;
    }

    setSelectingSize(true);
  }

  if (selectingSize) {
    return (
      <div
        className="quick-add quick-add--sizes"
        onMouseLeave={() => setSelectingSize(false)}
      >
        {sizes.map((size) => {
          const sizeStock = product.stockBySize?.[size];
          const unavailable = typeof sizeStock === "number" && sizeStock <= 0;

          return (
            <button
              key={size}
              type="button"
              className="quick-add-size-btn"
              disabled={unavailable}
              onClick={(e) => handleSelectSize(e, size)}
            >
              {size}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <button type="button" className="quick-add" onClick={handleInitialClick}>
      <span>Adicionar à sacola</span>
      <span>+</span>
    </button>
  );
}
