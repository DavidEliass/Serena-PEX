export const FREE_SHIPPING_THRESHOLD = 299;
export const MAX_ITEM_QUANTITY = 10;

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function hasFreeShipping(subtotal: number) {
  return subtotal >= FREE_SHIPPING_THRESHOLD;
}

export type ShippingQuote = {
  regionLabel: string;
  price: number;
  businessDays: number;
  isFree: boolean;
};

type ShippingRegion = {
  cepPrefixes: string[];
  label: string;
  price: number;
  businessDays: number;
};

// Simulação por primeiro dígito do CEP. Trocar por cotação real quando houver integração de envio.
const SHIPPING_REGIONS: ShippingRegion[] = [
  {
    cepPrefixes: ["0", "1"],
    label: "Estado de São Paulo",
    price: 19.9,
    businessDays: 3,
  },
  {
    cepPrefixes: ["2", "3"],
    label: "Rio de Janeiro, Espírito Santo e Minas Gerais",
    price: 29.9,
    businessDays: 5,
  },
  {
    cepPrefixes: ["8", "9"],
    label: "Paraná, Santa Catarina e Rio Grande do Sul",
    price: 34.9,
    businessDays: 7,
  },
  {
    cepPrefixes: ["4", "5", "6", "7"],
    label: "Norte, Nordeste e Centro-Oeste",
    price: 44.9,
    businessDays: 10,
  },
];

function normalizeCep(cep: string) {
  return cep.replace(/\D/g, "");
}

export function getShippingQuote(
  cep: string,
  subtotal: number,
): ShippingQuote | null {
  const digits = normalizeCep(cep);
  if (digits.length !== 8) return null;

  const region = SHIPPING_REGIONS.find((candidate) =>
    candidate.cepPrefixes.includes(digits[0]),
  );
  if (!region) return null;

  const isFree = hasFreeShipping(subtotal);
  return {
    regionLabel: region.label,
    price: isFree ? 0 : region.price,
    businessDays: region.businessDays,
    isFree,
  };
}
