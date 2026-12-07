import type { CollectionConfig } from "payload";
import { anyone, isAdmin, isAdminOrSelf } from "../access";

export const Customers: CollectionConfig = {
  slug: "customers",
  auth: true, // Habilita login, senha e recuperação de conta para clientes
  access: {
    create: anyone, // Permite cadastro no site
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  labels: {
    singular: "Cliente",
    plural: "Clientes",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email", "phone"],
    group: "Contas",
  },
  fields: [
    {
      name: "name",
      label: "Nome Completo",
      type: "text",
      required: true,
    },
    {
      name: "phone",
      label: "WhatsApp / Telefone",
      type: "text",
    },
    {
      name: "cpf",
      label: "CPF",
      type: "text",
    },
    {
      name: "addresses",
      label: "Endereços Salvos",
      type: "array",
      fields: [
        {
          name: "label",
          label: "Identificação (ex: Casa, Trabalho)",
          type: "text",
          defaultValue: "Casa",
        },
        {
          type: "row",
          fields: [
            { name: "zipCode", label: "CEP", type: "text", required: true },
            { name: "street", label: "Rua", type: "text", required: true },
            { name: "number", label: "Número", type: "text", required: true },
          ],
        },
        {
          type: "row",
          fields: [
            { name: "complement", label: "Complemento", type: "text" },
            {
              name: "neighborhood",
              label: "Bairro",
              type: "text",
              required: true,
            },
            { name: "city", label: "Cidade", type: "text", required: true },
            {
              name: "state",
              label: "Estado (UF)",
              type: "text",
              required: true,
            },
          ],
        },
      ],
    },
  ],
};
