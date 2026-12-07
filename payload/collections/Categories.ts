// src/collections/Categories.ts
import type { CollectionConfig } from "payload";
import { anyone, isAdmin } from "../access/index";

export const Categories: CollectionConfig = {
  slug: "categories",
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "title",
    group: "Produtos",
  },
  fields: [{ name: "title", type: "text", required: true }],
};
