export const faqItems = [
  {
    question: "A Serena tem loja física?",
    answer:
      "Não temos Loja fisica, somos uma loja online que vende as melhores roupas para todas .",
  },
  {
    question: "Quais métodos de pagamento são aceitos?",
    answer: "Aceitamos cartões de crédito e débito, Pix .",
  },
  {
    question: "Como faço para cancelar o pedido?",
    answer:
      "Entre em contato com nossa equipe o quanto antes pelo instagram e informe o número do pedido.",
  },
  {
    question: "Como calculo o frete da minha compra?",
    answer:
      "O Frete é feito na modalide de combinar com o vendedor, entramos em contato para organizamos o frete ",
  },
  {
    question: "Como entro em contato com o suporte?",
    answer: "Nossa equipe atende pelo instagram . Vamos ajudar com seu pedido.",
  },
] as const;

export type FaqQuestions = (typeof faqItems)[number]["question"];
