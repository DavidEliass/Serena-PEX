import type { CollectionConfig } from "payload";
import { anyone, isAdmin, isAdminOrOrderOwner } from "../access";

export const Orders: CollectionConfig = {
  slug: "orders",
  access: {
    read: isAdminOrOrderOwner,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  labels: {
    singular: "Pedido",
    plural: "Pedidos",
  },
  admin: {
    useAsTitle: "orderNumber",
    defaultColumns: ["orderNumber", "status", "total", "createdAt"],
    group: "Vendas", // Agrupa no menu lateral (opcional)
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "orderNumber",
          label: "Número do Pedido",
          type: "text",
          required: true,
          unique: true, // Ex: "#1001"
        },
        {
          name: "idempotencyKey",
          label: "Chave de idempotência",
          type: "text",
          unique: true,
          index: true,
          admin: {
            hidden: true,
          },
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          defaultValue: "pending",
          required: true,
          options: [
            { label: "Pendente", value: "pending" },
            { label: "Pago", value: "paid" },
            { label: "Enviado", value: "shipped" },
            { label: "Entregue", value: "delivered" },
            { label: "Cancelado", value: "cancelled" },
          ],
        },
      ],
    },
    // Dados do Cliente
    {
      name: "customer",
      label: "Dados do Cliente",
      type: "group",
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "name",
              label: "Nome Completo",
              type: "text",
              required: true,
            },
            {
              name: "email",
              label: "E-mail",
              type: "email",
              required: true,
            },
            {
              name: "phone",
              label: "WhatsApp / Telefone",
              type: "text",
            },
          ],
        },
        {
          name: "shippingAddress",
          label: "Endereço de Entrega",
          type: "textarea",
          required: true,
        },
      ],
    },
    // Itens comprados
    {
      name: "items",
      label: "Itens do Pedido",
      type: "array",
      minRows: 1,
      required: true,
      fields: [
        {
          name: "product",
          label: "Produto",
          type: "relationship",
          relationTo: "products",
          required: true,
        },
        {
          type: "row",
          fields: [
            {
              name: "color",
              label: "Cor Escolhida",
              type: "text", // Ex: "Castanho"
            },
            {
              name: "size",
              label: "Tamanho",
              type: "relationship",
              relationTo: "sizes",
            },
            {
              name: "quantity",
              label: "Quantidade",
              type: "number",
              min: 1,
              defaultValue: 1,
              required: true,
            },
            {
              name: "unitPrice",
              label: "Preço Unitário Pago (R$)",
              type: "number",
              required: true, // Salva o valor do momento da compra
            },
          ],
        },
      ],
    },
    // Totais e Pagamento
    {
      type: "row",
      fields: [
        {
          name: "paymentMethod",
          label: "Forma de Pagamento",
          type: "select",
          options: [
            { label: "Cartão de Crédito", value: "credit_card" },
            { label: "PIX", value: "pix" },
            { label: "Boleto", value: "boleto" },
          ],
        },
        {
          name: "total",
          label: "Valor Total (R$)",
          type: "number",
          required: true,
        },
      ],
    },
  ],
};
