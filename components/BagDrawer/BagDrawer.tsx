"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useBag } from "@/contexts/BagContext";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/checkout";
import "./style.css";

interface BagDrawerProps {
  freeShippingThreshold?: number;
}

export function BagDrawer({
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD,
}: BagDrawerProps) {
  const router = useRouter();
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    closeBag,
    updateQuantity,
    removeItem,
  } = useBag();

  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - subtotal,
  );
  const shippingProgress = Math.min(
    100,
    (subtotal / freeShippingThreshold) * 100,
  );

  const maxInstallments = Math.max(
    1,
    ...items.map((item) =>
      "maxInstallments" in item &&
      typeof item.maxInstallments === "number" &&
      item.maxInstallments > 0
        ? item.maxInstallments
        : 6,
    ),
  );

  const formatPrice = (value: number) => formatCurrency(value);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeBag]);

  const handleGoToCheckout = () => {
    closeBag();
    router.push("/checkout");
  };

  return (
    <div
      className={`bag-drawer-root ${isOpen ? "is-open" : ""}`}
      aria-hidden={!isOpen}
    >
      <div
        className="bag-drawer-backdrop"
        onClick={closeBag}
        aria-hidden="true"
      />

      <aside
        className="bag-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Sacola de compras"
      >
        {/* Cabeçalho */}
        <header className="bag-drawer-header">
          <div>
            <h2>Sua sacola</h2>
            <span>
              {totalItems} {totalItems === 1 ? "item" : "itens"}
            </span>
          </div>
          <button
            type="button"
            className="bag-drawer-close"
            onClick={closeBag}
            aria-label="Fechar sacola"
          >
            ✕
          </button>
        </header>

        {items.length > 0 && (
          <div className="bag-shipping-bar">
            <p>
              {remainingForFreeShipping === 0 ? (
                <>
                  Você ganhou <strong>frete grátis</strong> neste pedido.
                </>
              ) : (
                <>
                  Faltam{" "}
                  <strong>{formatPrice(remainingForFreeShipping)}</strong> para
                  frete grátis.
                </>
              )}
            </p>
            <div className="bag-shipping-track">
              <div
                className="bag-shipping-fill"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Lista de produtos */}
        <div className="bag-drawer-body">
          {items.length === 0 ? (
            <div className="bag-drawer-empty">
              <p>Sua sacola está vazia.</p>
              <span>Explore a coleção para adicionar peças.</span>
              <button
                type="button"
                className="bag-continue-btn"
                onClick={closeBag}
              >
                Continuar explorando
              </button>
            </div>
          ) : (
            <ul className="bag-item-list">
              {items.map((item) => {
                const maxStock =
                  "maxStock" in item && typeof item.maxStock === "number"
                    ? item.maxStock
                    : undefined;
                const isAtMaxStock =
                  typeof maxStock === "number" && item.quantity >= maxStock;

                return (
                  <li
                    key={`${item.id}-${item.color}-${item.size}`}
                    className="bag-item-card"
                  >
                    <div className="bag-item-thumb">
                      <img
                        src={item.image || "/placeholder-product.png"}
                        alt={item.name}
                      />
                    </div>

                    <div className="bag-item-info">
                      <div className="bag-item-top">
                        <h3>{item.name}</h3>
                        <button
                          type="button"
                          className="bag-item-remove"
                          onClick={() =>
                            removeItem(item.id, item.size, item.color)
                          }
                          aria-label={`Remover ${item.name}`}
                        >
                          Remover
                        </button>
                      </div>

                      <p className="bag-item-variant">
                        Cor {item.color} · Tamanho {item.size}
                      </p>

                      <div className="bag-item-bottom">
                        <div className="bag-item-qty">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                -1,
                                item.color,
                              )
                            }
                            aria-label="Diminuir quantidade"
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.size, 1, item.color)
                            }
                            disabled={isAtMaxStock}
                            aria-label="Aumentar quantidade"
                          >
                            +
                          </button>
                        </div>

                        <strong className="bag-item-price">
                          {formatPrice(item.price * item.quantity)}
                        </strong>
                      </div>

                      {isAtMaxStock &&
                        typeof maxStock === "number" &&
                        maxStock > 0 && (
                          <p className="bag-item-stock-warning">
                            {maxStock === 1
                              ? "Última unidade disponível"
                              : `Apenas ${maxStock} disponíveis`}
                          </p>
                        )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Rodapé fixo */}
        {items.length > 0 && (
          <footer className="bag-drawer-footer">
            <div className="bag-subtotal-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <p className="bag-installments-note">
              ou em até {maxInstallments}x de{" "}
              {formatPrice(Math.ceil(subtotal / maxInstallments))} sem juros
            </p>

            <button
              type="button"
              className="bag-checkout-btn"
              onClick={handleGoToCheckout}
            >
              <span>Finalizar compra</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}