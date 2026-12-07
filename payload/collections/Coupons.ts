import type { CollectionConfig } from "payload";
import { isAdmin } from "../access";

export const Coupons: CollectionConfig = {
  slug: "coupons",
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: isAdmin,
    update: isAdmin,
  },
  labels: {
    singular: "Cupom",
    plural: "Cupons",
  },
  admin: {
    useAsTitle: "code",
    defaultColumns: [
      "code",
      "discountType",
      "discountValue",
      "active",
      "usedCount",
    ],
    group: "Vendas",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "code",
          label: "Código do Cupom",
          type: "text",
          required: true,
          unique: true, // Ex: "BEMVINDO10"
        },
        {
          name: "active",
          label: "Ativo",
          type: "checkbox",
          defaultValue: true,
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "discountType",
          label: "Tipo de Desconto",
          type: "select",
          required: true,
          defaultValue: "percentage",
          options: [
            { label: "Porcentagem (%)", value: "percentage" },
            { label: "Valor Fixo (R$)", value: "fixed" },
          ],
        },
        {
          name: "discountValue",
          label: "Valor do Desconto",
          type: "number",
          required: true, // Ex: 10 (para 10% ou R$ 10)
        },
        {
          name: "minOrderValue",
          label: "Pedido Mínimo (R$)",
          type: "number",
          defaultValue: 0,
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "expiresAt",
          label: "Data de Validade",
          type: "date",
        },
        {
          name: "maxUses",
          label: "Limite Máximo de Usos",
          type: "number",
        },
        {
          name: "usedCount",
          label: "Vezes Utilizado",
          type: "number",
          defaultValue: 0,
          admin: {
            readOnly: true,
          },
        },
      ],
    },
  ],
};
