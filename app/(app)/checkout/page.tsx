import type { Metadata } from 'next'
import './style.css'
import { CheckoutView } from '@/components/Checkout/checkout-view'

export const metadata: Metadata = {
  title: 'Sacola e entrega — Serena',
  description: 'Revise sua sacola, informe os dados de entrega e envie seu pedido para a Serena.',
}

export default function CheckoutPage() {
  return <CheckoutView />
}
