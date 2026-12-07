import type { CollectionConfig } from "payload";
import { anyone, isAdmin } from "../access";

export const Sizes: CollectionConfig = {
  slug: "sizes",
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "name",
    group: "Produtos",
  },
  fields: [
    {
      name: "name",
      label: "Tamanho",
      type: "text",
      required: true,
      unique: true, // Evita tamanhos duplicados (ex: "34", "GG", "Único")
    },
  ],
};
