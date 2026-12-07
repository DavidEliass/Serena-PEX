import type { CollectionConfig } from "payload";
import { anyone, isAdmin } from "../access";

export const Reviews: CollectionConfig = {
  slug: "reviews",
  labels: {
    singular: "Avaliação",
    plural: "Avaliações",
  },

  admin: {
    useAsTitle: "authorName",
    defaultColumns: ["product", "authorName", "rating", "approved"],
    group: "Produtos",
  },

  access: {
    read: ({ req: { user } }) => {
      if (user?.collection === "users") return true;
      return { approved: { equals: true } }; // Público só vê avaliações aprovadas!
    },
    create: anyone,
    update: isAdmin,
    delete: isAdmin,
  },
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
          name: "authorName",
          label: "Nome do Cliente",
          type: "text",
          required: true,
        },
        {
          name: "rating",
          label: "Nota (1 a 5)",
          type: "number",
          min: 1,
          max: 5,
          required: true,
          defaultValue: 5,
        },
        {
          name: "approved",
          label: "Aprovada para exibição",
          type: "checkbox",
          defaultValue: false,
        },
      ],
    },
    {
      name: "comment",
      label: "Comentário",
      type: "textarea",
      required: true,
    },
  ],
};
