'use client'

import { useEffect, useRef } from 'react'
import { ArrowRight, Check } from 'lucide-react'

type CheckoutSuccessProps = {
  whatsappHref: string
}

export function CheckoutSuccess({ whatsappHref }: CheckoutSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section className="checkout-empty checkout-success" aria-labelledby="checkout-success-title">
      <span className="checkout-success-icon" aria-hidden="true">
        <Check />
      </span>
      <span className="product-kicker">PEDIDO ENVIADO</span>
      <h1 id="checkout-success-title" ref={headingRef} tabIndex={-1}>
        Pedido recebido.
      </h1>
      <p>
        Seus dados foram enviados. Em breve entraremos em contato pelo WhatsApp para confirmar o pagamento por Pix ou
        cartão e o envio.
      </p>
      <p className="checkout-notice">
        <strong>Frete a combinar com a vendedora.</strong> <br></br>O valor e o prazo são confirmados no contato.
      </p>
      <a
        className="product-add-button"
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>Falar no WhatsApp</span>
        <ArrowRight aria-hidden="true" />
      </a>
      <a className="checkout-continue" href="/produtos">Continuar comprando</a>
    </section>
  )
}