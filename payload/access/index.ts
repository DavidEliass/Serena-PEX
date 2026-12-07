import type { Access } from "payload";

// Qualquer pessoa (visitantes do site)
export const anyone: Access = () => true;

// Apenas administradores da loja (collection 'users')
export const isAdmin: Access = ({ req: { user } }) => {
  return Boolean(user && user.collection === "users");
};

// Admin vê tudo; cliente logado vê apenas seus próprios dados (por ID)
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user.collection === "users") return true;

  return {
    id: {
      equals: user.id,
    },
  };
};

// Admin vê todos os pedidos; cliente vê apenas pedidos com o e-mail dele
export const isAdminOrOrderOwner: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user.collection === "users") return true;

  return {
    "customer.email": {
      equals: user.email,
    },
  };
};
