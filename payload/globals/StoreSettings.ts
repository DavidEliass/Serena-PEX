import type { GlobalConfig } from "payload";

export const StoreSettings: GlobalConfig = {
  slug: "store-settings",
  label: "Configurações da Loja",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "announcementBar",
      label: "Barra de Aviso no Topo",
      type: "text",
      defaultValue: "Frete grátis nas compras acima de R$ 499",
    },
    {
      name: "freeShippingThreshold",
      label: "Valor Mínimo para Frete Grátis (R$)",
      type: "number",
      defaultValue: 499,
    },
    {
      name: "heroBanners",
      label: "Banners da Página Inicial",
      type: "array",
      fields: [
        {
          name: "title",
          label: "Título",
          type: "text",
          required: true,
        },
        {
          name: "subtitle",
          label: "Subtítulo",
          type: "text",
        },
        {
          name: "image",
          label: "Imagem do Banner",
          type: "upload",
          relationTo: "media",
          required: true,
        },
        {
          name: "link",
          label: "Link do Botão (ex: /colecao/inverno)",
          type: "text",
        },
      ],
    },
    {
      name: "socialLinks",
      label: "Redes Sociais e Contato",
      type: "group",
      fields: [
        { name: "instagram", label: "URL do Instagram", type: "text" },
        { name: "whatsapp", label: "Número do WhatsApp", type: "text" },
        { name: "supportEmail", label: "E-mail de Atendimento", type: "email" },
      ],
    },
  ],
};
