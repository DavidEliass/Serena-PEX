export const products = [
  {
    slug: "casaco-siena",
    name: "Chemise Serena",
    kind: "Alfaiataria leve · Oliva",
    price: "R$ 45,99",
    priceValue: 45.99,
    description: "Para o trabalho, um almoço ou aquele compromisso especial.",
    image: "/images/01.jpeg",
    color: "#7b8062",
    category: "Casacos",
  },
  {
    slug: "camisa-aurora",
    name: "Camisa Aurora",
    kind: "Algodão orgânico · Ecru",
    price: "R$ 489",
    description:
      "Nossa calça jeans preta é perfeita para criar looks incríveis, do casual ao mais sofisticado.",
    priceValue: 489,
    image: "/images/02-frente.png",
    hoverImage: "/images/02-costa.jpeg",
    color: "#e8dfd2",
    category: "Camisas",
  },
  {
    slug: "calca-amara",
    name: "Calça Amara",
    kind: "Linho lavado · Oliva",
    price: "R$ 679",
    priceValue: 679,
    description:
      "Nossa blusa possui mangas 3/4 com punho e acabamento delicado em renda, perfeita para compor looks elegantes e versáteis",
    image: "/images/3.jpeg",
    hoverImage: "/images/3-costa.jpeg",
    color: "#7b8062",
    category: "Calças",
  },
  {
    slug: "trico-nilo",
    name: "Tricô Nilo",
    kind: "Lã merino · Areia",
    price: "R$ 890",
    priceValue: 890,
    image: "/images/04.jpeg",
    description:
      "Nossa blusa possui mangas 3/4 com punho e acabamento delicado em renda, perfeita para compor looks elegantes e versáteis",
    color: "#c5ad91",
    category: "Tricôs",
  },
] as const;

export type ProductCategory = (typeof products)[number]["category"];
