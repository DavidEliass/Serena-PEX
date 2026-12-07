import type { CollectionConfig } from "payload";
import { anyone, isAdmin } from "../access";
import { formatSlug } from "../hooks/formatSlug";

export const Products: CollectionConfig = {
  slug: "products",
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "price", "category"],
    group: "Produtos",
  },

  fields: [
    {
      name: "title",
      label: "Nome do Produto",
      type: "text",
      required: true, // Ex: "Casaco Siena"
    },
    {
      name: "slug",
      label: "Slug (URL)",
      type: "text",
      required: false,
      unique: true,
      admin: {
        position: "sidebar",
      },
      hooks: {
        beforeValidate: [formatSlug("title")],
      },
    },
    {
      name: "category",
      label: "Categoria",
      type: "relationship",
      relationTo: "categories", // Ex: "Roupas"
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "description",
      label: "Descrição",
      type: "textarea",
      required: true,
    },
    // Galeria de imagens (01 / 03)
    {
      name: "images",
      label: "Galeria de Fotos",
      type: "array",
      minRows: 1,
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },
    // Preços e parcelamento
    {
      type: "row",
      fields: [
        {
          name: "price",
          label: "Preço Atual (R$)",
          type: "number",
          required: true, // Ex: 1290
        },
        {
          name: "compareAtPrice",
          label: "Preço Original / De (R$)",
          type: "number", // Ex: 1490
        },
        {
          name: "maxInstallments",
          label: "Parcelas sem juros",
          type: "number",
          defaultValue: 6, // Ex: 6x de R$ 215,00
        },
      ],
    },
    // Cores Disponíveis
    {
      name: "colors",
      label: "Cores Disponíveis",
      type: "array",
      fields: [
        {
          name: "name",
          label: "Nome da Cor",
          type: "text",
          required: true, // Ex: "Castanho"
        },
        {
          name: "hex",
          label: "Código Hexadecimal",
          type: "text",
          required: true, // Ex: "#5C3A2E"
        },
      ],
    },
    // Tamanhos dinâmicos (relacionados à collection 'sizes') e Estoque
    {
      name: "sizes",
      label: "Tamanhos e Estoque",
      type: "array",
      fields: [
        {
          name: "size",
          label: "Tamanho",
          type: "relationship",
          relationTo: "sizes",
          required: true,
          admin: {
            allowCreate: true,
          },
        },
        {
          name: "stock",
          label: "Quantidade em Estoque",
          type: "number",
          defaultValue: 0,
          required: true,
        },
      ],
    },
    // Acordeões inferiores (Guia de tamanhos, Entrega e trocas)
    {
      name: "details",
      label: "Informações Adicionais (Acordeões)",
      type: "array",
      fields: [
        {
          name: "title",
          label: "Título",
          type: "text",
          required: true, // Ex: "Guia de tamanhos", "Entrega e trocas"
        },
        {
          name: "content",
          label: "Conteúdo",
          type: "richText",
          required: true,
        },
      ],
    },
  ],
};
