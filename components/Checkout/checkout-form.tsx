import type { ComponentProps, FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import type { CustomerDetails } from '../../lib/checkout'

type FieldProps = ComponentProps<'input'> & {
  label: string
  name: keyof CustomerDetails
  wide?: boolean
}

function Field({ label, wide = false, ...inputProps }: FieldProps) {
  return (
    <label className={wide ? 'checkout-field checkout-field-wide' : 'checkout-field'}>
      <span>{label}</span>
      <input {...inputProps} />
    </label>
  )
}

type CheckoutFormProps = {
  cep: string
  onCepChange: (cep: string) => void
  onSubmit: (customer: CustomerDetails) => void
  isSubmitting?: boolean
}

// Remove tags HTML (< e >) e caracteres de controle invisíveis
function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, '').trim()
}

export function CheckoutForm({
  cep,
  onCepChange,
  onSubmit,
  isSubmitting = false,
}: CheckoutFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (name: keyof CustomerDetails) => sanitizeText(String(data.get(name) ?? ''))

    onSubmit({
      name: read('name'),
      email: read('email'),
      phone: read('phone').replace(/\D/g, ''),
      cep: read('cep').replace(/\D/g, ''),
      street: read('street'),
      number: read('number'),
      complement: read('complement'),
      neighborhood: read('neighborhood'),
      city: read('city'),
      state: read('state').replace(/[^A-Za-z]/g, '').toUpperCase(),
    })
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      <Field label="Nome completo" name="name" autoComplete="name" maxLength={120} required wide />
      <Field label="E-mail" name="email" type="email" autoComplete="email" maxLength={120} required wide />
      <Field
        label="Telefone com DDD"
        name="phone"
        type="tel"
        autoComplete="tel"
        maxLength={15}
        minLength={14}
        placeholder="(19) 99999-9999"
        onInput={(e: FormEvent<HTMLInputElement>) => {
          const digits = e.currentTarget.value.replace(/\D/g, '').slice(0, 11)
          if (digits.length <= 2) {
            e.currentTarget.value = digits.length ? `(${digits}` : ''
          } else if (digits.length <= 6) {
            e.currentTarget.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`
          } else if (digits.length <= 10) {
            e.currentTarget.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
          } else {
            e.currentTarget.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
          }
        }}
        required
      />

      <Field
        label="CEP"
        name="cep"
        type="text"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={9}
        pattern="\d{5}-?\d{3}"
        value={cep}
        onChange={(event) => {
          const onlyNumbers = event.target.value.replace(/\D/g, '').slice(0, 8)
          onCepChange(onlyNumbers)
        }}
        required
      />
      <Field label="Endereço" name="street" autoComplete="address-line1" maxLength={150} required wide />
      <Field label="Número" name="number" maxLength={20} required />
      <Field label="Complemento (opcional)" name="complement" autoComplete="address-line2" maxLength={100} />
      <Field label="Bairro" name="neighborhood" maxLength={100} required />
      <Field label="Cidade" name="city" autoComplete="address-level2" maxLength={100} required />
      <Field
        label="UF"
        name="state"
        autoComplete="address-level1"
        maxLength={2}
        pattern="[A-Za-z]{2}"
        onInput={(e: FormEvent<HTMLInputElement>) => {
          e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z]/g, '').toUpperCase()
        }}
        required
      />
      <p className="checkout-note">
        Pagamento por Pix ou cartão é combinado com a equipe depois do envio do pedido.
      </p>
      <button type="submit" className="product-add-button" disabled={isSubmitting}>
        <span>{isSubmitting ? 'Enviando...' : 'Enviar pedido'}</span>
        <ArrowRight aria-hidden="true" />
      </button>
    </form>
  )
}