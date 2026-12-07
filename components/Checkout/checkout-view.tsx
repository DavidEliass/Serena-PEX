"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { useBag } from "@/contexts/BagContext";
import { NavComponent } from "@/components/navigation/navComponent";
import Footer from "@/components/footer";
import { CheckoutForm } from "./checkout-form";
import { CheckoutSummary } from "./checkout-summary";
import { CheckoutSuccess } from "./checkout-success";
import { getShippingQuote, type CustomerDetails } from "../../lib/checkout";

const WHATSAPP_NUMBER = "5519999999999"; // Substitua pelo WhatsApp da vendedora/loja (DDI + DDD + número)

type CreatedOrderState = {
  orderId: string | number;
  orderNumber: string;
  whatsappHref: string;
};

function createIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function buildOrderWhatsAppHref(params: {
  orderNumber: string;
  customer: CustomerDetails;
  items: Array<{
    name: string;
    color: string;
    size: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  total: number;
}): string {
  const { orderNumber, customer, items, subtotal, total } = params;

  const formatBRL = (value: number) =>
    value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const itemsText = items
    .map(
      (item) =>
        `• ${item.quantity}x ${item.name} (Cor: ${item.color}, Tam: ${item.size}) — ${formatBRL(item.price * item.quantity)}`,
    )
    .join("\n");

  const complementLine = customer.complement?.trim()
    ? ` (${customer.complement.trim()})`
    : "";

  const message = [
    `Olá! Acabei de enviar o pedido *${orderNumber}* na *Serena*.`,
    "",
    "*Meus dados:*",
    `Nome: ${customer.name}`,
    `WhatsApp: ${customer.phone}`,
    `E-mail: ${customer.email}`,
    `Endereço: ${customer.street}, ${customer.number}${complementLine} - ${customer.neighborhood} - ${customer.city}/${customer.state} - CEP: ${customer.cep}`,
    "",
    "*Itens:*",
    itemsText,
    "",
    `Subtotal: ${formatBRL(subtotal)}`,
    `Total estimado: ${formatBRL(total)} (frete a combinar)`,
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function EmptyCart() {
  return (
    <section className="checkout-empty" aria-labelledby="checkout-empty-title">
      <span className="product-kicker">SACOLA</span>
      <h1 id="checkout-empty-title">Sua sacola está vazia.</h1>
      <p>Escolha uma peça e adicione à sacola para continuar.</p>
      <Link className="product-add-button" href="/produtos">
        <span>Ver todas as peças</span>
        <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
}

function CheckoutLoading() {
  return (
    <section className="checkout-empty" aria-live="polite">
      <span className="product-kicker">SACOLA</span>
      <h1>Carregando sua sacola...</h1>
    </section>
  );
}

export function CheckoutView() {
  const { items, isHydrated, updateQuantity, removeItem, clearBag } = useBag();
  const [cep, setCep] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderState | null>(
    null,
  );
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    idempotencyKeyRef.current = createIdempotencyKey();
  }, [items]);

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items],
  );

  const shipping = getShippingQuote(cep, subtotal);

  const summaryItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        key: `${item.id}::${item.size}::${item.color}`,
      })),
    [items],
  );

  function handleSummaryQuantityChange(
    itemKeyOrId: string | number,
    nextQty: number,
  ) {
    const keyStr = String(itemKeyOrId);
    const matched =
      summaryItems.find((item) => item.key === keyStr) ??
      summaryItems.find((item) => String(item.id) === keyStr);

    if (!matched) return;

    if (nextQty <= 0) {
      removeItem(matched.id, matched.size, matched.color ?? "");
      return;
    }

    const delta = nextQty - matched.quantity;
    if (delta !== 0) {
      updateQuantity(matched.id, matched.size, delta, matched.color ?? "");
    }
  }

  function handleSummaryRemove(itemKeyOrId: string | number) {
    const keyStr = String(itemKeyOrId);
    const matched =
      summaryItems.find((item) => item.key === keyStr) ??
      summaryItems.find((item) => String(item.id) === keyStr);

    if (!matched) return;
    removeItem(matched.id, matched.size, matched.color ?? "");
  }

  async function handleSubmit(customer: CustomerDetails) {
    if (items.length === 0 || isSubmitting) return;

    const shippingQuote = getShippingQuote(customer.cep, subtotal);
    if (!shippingQuote) {
      setCheckoutError("Informe um CEP válido para calcular a entrega.");
      return;
    }

    setIsSubmitting(true);
    setCheckoutError(null);

    try {
      const idempotencyKey =
        idempotencyKeyRef.current ?? createIdempotencyKey();
      idempotencyKeyRef.current = idempotencyKey;

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey,
        },
        body: JSON.stringify({
          customer,
          items: items.map((item) => ({
            productId: item.id,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.orderId) {
        setCheckoutError(
          data?.error || "Não foi possível registrar o seu pedido.",
        );
        setIsSubmitting(false);
        return;
      }

      const orderNumber = data.orderNumber ?? String(data.orderId);
      const total = Number(data.total ?? subtotal + shippingQuote.price);
      const whatsappHref = buildOrderWhatsAppHref({
        orderNumber,
        customer,
        items,
        subtotal,
        total,
      });

      setCreatedOrder({
        orderId: data.orderId,
        orderNumber,
        whatsappHref,
      });
      clearBag();
      setIsSubmitting(false);
    } catch {
      setCheckoutError("Falha de conexão ao enviar o pedido.");
      setIsSubmitting(false);
    }
  }

  let content: ReactNode;
  if (createdOrder) {
    content = <CheckoutSuccess whatsappHref={createdOrder.whatsappHref} />;
  } else if (!isHydrated) {
    content = <CheckoutLoading />;
  } else if (items.length === 0) {
    content = <EmptyCart />;
  } else {
    content = (
      <div className="checkout-grid">
        <section
          className="checkout-form-section"
          aria-labelledby="checkout-form-title"
        >
          <span className="product-kicker">FINALIZAR PEDIDO</span>
          <h1 id="checkout-form-title">Entrega</h1>

          {checkoutError && (
            <p className="product-feedback" role="alert">
              {checkoutError}
            </p>
          )}

          {isSubmitting && (
            <p className="product-feedback" role="status" aria-live="polite">
              Registrando seu pedido...
            </p>
          )}

          <CheckoutForm
            cep={cep}
            onCepChange={setCep}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        </section>

        <CheckoutSummary
          items={summaryItems}
          subtotal={subtotal}
          shipping={shipping}
          onQuantityChange={handleSummaryQuantityChange}
          onRemove={handleSummaryRemove}
        />
      </div>
    );
  }

  return (
    <main className="product-preview checkout-page">
      <NavComponent />
      {content}
      <Footer />
    </main>
  );
}
