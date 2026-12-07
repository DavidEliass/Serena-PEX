import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import {
  MAX_ITEM_QUANTITY,
  formatCurrency,
  type ShippingQuote,
} from "../../lib/checkout";

export type CheckoutSummaryItem = {
  key: string;
  id: string | number;
  name: string;
  color?: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
  maxStock?: number;
};

type CheckoutSummaryProps = {
  items: CheckoutSummaryItem[];
  subtotal: number;
  shipping: ShippingQuote | null;
  onQuantityChange: (itemKey: string, quantity: number) => void;
  onRemove: (itemKey: string) => void;
};

export function CheckoutSummary({
  items,
  subtotal,
  shipping,
  onQuantityChange,
  onRemove,
}: CheckoutSummaryProps) {
  const total = subtotal + (shipping?.price ?? 0);
  const shippingValue = shipping
    ? shipping.isFree
      ? "Grátis"
      : formatCurrency(shipping.price)
    : "A calcular pelo CEP";

  return (
    <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
      <h2 id="checkout-summary-title">Sua sacola</h2>

      <ul className="checkout-items">
        {items.map((item) => {
          const maxAllowed =
            typeof item.maxStock === "number" && item.maxStock > 0
              ? Math.min(MAX_ITEM_QUANTITY, item.maxStock)
              : MAX_ITEM_QUANTITY;

          return (
            <li className="checkout-item" key={item.key}>
              <div className="checkout-item-image">
                <Image src={item.image} alt={item.name} fill sizes="88px" />
              </div>
              <div className="checkout-item-info">
                <strong>{item.name}</strong>
                {item.color && <span>Cor {item.color}</span>}
                <span>Tamanho {item.size}</span>
                <div className="checkout-item-controls">
                  <div
                    className="product-quantity"
                    role="group"
                    aria-label={`Quantidade de ${item.name}, tamanho ${item.size}`}
                  >
                    <button
                      type="button"
                      aria-label="Diminuir quantidade"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        onQuantityChange(item.key, item.quantity - 1)
                      }
                    >
                      <Minus aria-hidden="true" />
                    </button>
                    <output aria-live="polite">{item.quantity}</output>
                    <button
                      type="button"
                      aria-label="Aumentar quantidade"
                      disabled={item.quantity >= maxAllowed}
                      onClick={() =>
                        onQuantityChange(item.key, item.quantity + 1)
                      }
                    >
                      <Plus aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="checkout-remove"
                    onClick={() => onRemove(item.key)}
                  >
                    Remover
                  </button>
                </div>
              </div>
              <strong className="checkout-item-price">
                {formatCurrency(item.price * item.quantity)}
              </strong>
            </li>
          );
        })}
      </ul>

      <dl className="checkout-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div>
          <dt>Frete</dt>
          <dd>{shippingValue}</dd>
        </div>
      </dl>

      {shipping && !shipping.isFree && (
        <p className="checkout-note">
          {shipping.regionLabel}, até {shipping.businessDays} dias úteis
        </p>
      )}
      {!shipping && (
        <p className="checkout-note">
          Informe o CEP no endereço para calcular o frete.
        </p>
      )}

      <p className="checkout-total">
        <span>{shipping ? "Total" : "Total sem frete"}</span>
        <strong>{formatCurrency(total)}</strong>
      </p>
    </aside>
  );
}