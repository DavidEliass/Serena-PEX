import type { FieldHook } from "payload";

const format = (val: string): string =>
  val
    .normalize("NFD") // Separa os acentos das letras (ex: "á" -> "a" + "´")
    .replace(/[\u0300-\u036f]/g, "") // Remove os acentos
    .replace(/ /g, "-") // Troca espaços por hífen
    .replace(/[^\w-]+/g, "") // Remove caracteres especiais (pontos, vírgulas, etc.)
    .toLowerCase();

export const formatSlug =
  (fallback: string): FieldHook =>
  ({ data, operation, value }) => {
    // Se você digitou um slug manualmente no painel, apenas formata ele
    if (typeof value === "string" && value.length > 0) {
      return format(value);
    }

    // Ao criar um documento novo (ou se o slug estiver vazio), gera a partir do campo base (ex: 'title')
    if (operation === "create" || !data?.slug) {
      const fallbackData = data?.[fallback];

      if (fallbackData && typeof fallbackData === "string") {
        return format(fallbackData);
      }
    }

    return value;
  };
