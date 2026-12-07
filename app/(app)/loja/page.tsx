"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { products } from "@/components/products";

const categories = [
  {
    title: "Alfaiataria leve",
    count: "12 peças",
    image: "photo-1487222477894-8943e31ef7b2",
  },
  {
    title: "Tricôs & texturas",
    count: "08 peças",
    image: "photo-1576566588028-4147f3842f27",
  },
  {
    title: "Básicos essenciais",
    count: "16 peças",
    image: "photo-1434389677669-e08b4cac3105",
  },
];

const faqItems = [
  {
    question: "A Serena tem loja física?",
    answer:
      "Sim. Nosso ateliê fica na Vila Madalena, em São Paulo. Escreva para nós para combinar sua visita.",
  },
  {
    question: "Quais métodos de pagamento são aceitos?",
    answer:
      "Aceitamos cartões de crédito e débito, Pix e as opções disponíveis no checkout.",
  },
  {
    question: "Como faço para cancelar o pedido?",
    answer:
      "Entre em contato com nossa equipe o quanto antes pelo e-mail oi@forma.com.br e informe o número do pedido.",
  },
  {
    question: "Como calculo o frete da minha compra?",
    answer:
      "Informe seu CEP no carrinho ou no checkout para consultar as opções e prazos de entrega disponíveis.",
  },
  {
    question: "Como entro em contato com o suporte?",
    answer:
      "Nossa equipe atende pelo e-mail oi@forma.com.br. Vamos ajudar com seu pedido.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  link,
  href,
}: {
  eyebrow: string;
  title: string;
  link?: string;
  href?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {link && (
        <a className="text-link" href={href ?? "#colecao"}>
          {link}
          <ArrowUpRight size={15} />
        </a>
      )}
    </div>
  );
}

export default function Home() {
  const [bagCount, setBagCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <main>
      <div className="announcement">
        Frete grátis para compras acima de R$ 299 <span>·</span> Nova coleção
        outono / inverno
      </div>
      <header className="site-header">
        <button
          className="mobile-menu icon-button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <a href="#inicio" className="wordmark">
          forma<span>.</span>
          <small>ATELIER CONTEMPORÂNEO</small>
        </a>
        <nav
          className={menuOpen ? "main-nav is-open" : "main-nav"}
          aria-label="Navegação principal"
        >
          <a href="#novidades" onClick={() => setMenuOpen(false)}>
            Novidades
          </a>
          <a href="/produtos" onClick={() => setMenuOpen(false)}>
            Todos os produtos
          </a>
          <a href="#colecao" onClick={() => setMenuOpen(false)}>
            Coleções
          </a>
          <a href="#essenciais" onClick={() => setMenuOpen(false)}>
            Essenciais
          </a>
          <a href="#manifesto" onClick={() => setMenuOpen(false)}>
            Nossa essência
          </a>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-action" aria-label="Buscar">
            <Search />
          </button>
          <button
            className="icon-button profile-action"
            aria-label="Minha conta"
          >
            <UserRound />
          </button>
          <button
            className="icon-button bag-action"
            aria-label={`Sacola, ${bagCount} itens`}
          >
            <ShoppingBag />
            {bagCount > 0 && <span className="bag-count">{bagCount}</span>}
          </button>
        </div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow">OUTONO · INVERNO 2025</span>
          <h1>
            Vestir o tempo.
            <br />
            <em>Sentir a forma.</em>
          </h1>
          <p>
            Peças feitas para acompanhar você — com matéria natural, desenho
            preciso e a beleza do que permanece.
          </p>
          <a className="button button-dark" href="#novidades">
            Explorar coleção <ArrowRight size={16} />
          </a>
          <div className="hero-note">
            <span className="note-line" />
            Feito devagar. Feito para durar.
          </div>
        </div>
        <div className="hero-image-wrap">
          <Image
            src="/atelier-hero.png"
            alt="Editorial Forma Atelier: casaco de lã em tons terrosos sob luz natural"
            fill
            priority
            sizes="(max-width: 760px) 100vw, 54vw"
            className="hero-image"
          />
          <div className="image-caption">
            <span>01 / 04</span>
            <span>Texturas de inverno, sem pressa</span>
          </div>
          <div className="hero-stamp">
            FORMA
            <br />
            <span>EST. 2018</span>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Manifesto da marca">
        <span>MATÉRIA NATURAL</span>
        <i>✳</i>
        <span>DESENHO ATEMPORAL</span>
        <i>✳</i>
        <span>FEITO COM INTENÇÃO</span>
        <i>✳</i>
        <span>MATÉRIA NATURAL</span>
      </div>

      <section className="products-section section-shell" id="novidades">
        <SectionHeading
          eyebrow="ESCOLHAS DA ESTAÇÃO"
          title="Feitas para ficar."
          link="Ver todas as peças"
          href="/produtos"
        />
        <div className="product-grid">
          {products.map((product, index) => (
            <article className="product-card" key={product.name}>
              <div className="product-image-wrap">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 600px) 50vw, (max-width: 1000px) 25vw, 22vw"
                  className="product-image"
                />
                {index === 0 && <span className="product-tag">MAIS AMADO</span>}
                <button
                  className="wishlist icon-button"
                  aria-label={`Adicionar ${product.name} aos favoritos`}
                >
                  <Heart />
                </button>
                <button
                  className="quick-add"
                  onClick={() => setBagCount((count) => count + 1)}
                >
                  Adicionar à sacola <span>+</span>
                </button>
              </div>
              <div className="product-meta">
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.kind}</p>
                </div>
                <span className="product-price">{product.price}</span>
              </div>
              <div
                className="product-swatches"
                aria-label={`Cor: ${product.kind.split("·")[1]}`}
              >
                <span
                  className="swatch selected"
                  style={{ backgroundColor: product.color }}
                />
                <span
                  className="swatch"
                  style={{ backgroundColor: "#d9d1c6" }}
                />
                <span
                  className="swatch"
                  style={{ backgroundColor: "#32352e" }}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="manifesto" id="manifesto">
        <div className="manifesto-intro">
          <span className="eyebrow">MENOS, MAS MELHOR</span>
          <h2>
            O essencial
            <br />
            <em>bem pensado.</em>
          </h2>
          <p>
            Escolhas conscientes, materiais honestos e cuidado em cada detalhe.
            Acreditamos que o vestir pode ser simples — e ainda assim,
            extraordinário.
          </p>
          <a href="#essenciais" className="text-link">
            Conheça nossa essência <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="values-grid">
          <div className="value-card">
            <span className="value-icon leaf-icon">✳</span>
            <span className="eyebrow">01 — MATÉRIA</span>
            <h3>Fibras naturais</h3>
            <p>
              Algodão orgânico, linho e lã rastreável. Matérias que respiram e
              envelhecem com beleza.
            </p>
          </div>
          <div className="value-card">
            <span className="value-icon">⌂</span>
            <span className="eyebrow">02 — ORIGEM</span>
            <h3>Feito por perto</h3>
            <p>
              Produção local, em pequenos lotes, com relações justas e respeito
              por quem faz.
            </p>
          </div>
          <div className="value-card">
            <span className="value-icon">◌</span>
            <span className="eyebrow">03 — DESENHO</span>
            <h3>Tempo a favor</h3>
            <p>
              Silhuetas que atravessam estações. Menos tendência, mais
              significado.
            </p>
          </div>
        </div>
      </section>

      <section className="categories-section section-shell" id="colecao">
        <SectionHeading
          eyebrow="ENCONTRE SEU RITMO"
          title="Um guarda-roupa, muitas histórias."
          link="Explorar produtos"
          href="/produtos"
        />
        <div className="category-grid">
          {categories.map((category, index) => (
            <a
              href="#essenciais"
              className={`category-card category-${index + 1}`}
              key={category.title}
            >
              <Image
                src={`https://images.unsplash.com/${category.image}?auto=format&fit=crop&w=900&q=85`}
                alt=""
                fill
                sizes="(max-width: 700px) 100vw, 33vw"
                className="category-image"
              />
              <div className="category-overlay" />
              <div className="category-caption">
                <span className="eyebrow">{category.count}</span>
                <h3>{category.title}</h3>
              </div>
              <span className="category-arrow">
                <ArrowUpRight size={18} />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section
        className="testimonials-section"
        id="depoimentos"
        aria-labelledby="testimonials-title"
      >
        <div className="testimonials-heading">
          <span className="eyebrow">A EXPERIÊNCIA DE QUEM VESTE</span>
          <h2 id="testimonials-title">A Forma, em boas palavras.</h2>
          <p>
            Peças pensadas para acompanhar a vida real — e para serem lembradas.
          </p>
        </div>
        <div className="testimonials-grid">
          <article className="testimonial-card">
            <div
              className="testimonial-stars"
              role="img"
              aria-label="Avaliação de cinco estrelas"
            >
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <blockquote>
              “O casaco tem um caimento lindo e é ainda mais confortável do que
              eu imaginava. Já virou meu favorito.”
            </blockquote>
            <div className="testimonial-author">
              <span className="testimonial-avatar" aria-hidden="true">
                AM
              </span>
              <div>
                <strong>Ana M.</strong>
                <span>Casaco Siena</span>
              </div>
            </div>
          </article>
          <article className="testimonial-card">
            <div
              className="testimonial-stars"
              role="img"
              aria-label="Avaliação de cinco estrelas"
            >
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <blockquote>
              “Dá para sentir o cuidado no tecido e no acabamento. Uma peça
              simples, mas muito especial.”
            </blockquote>
            <div className="testimonial-author">
              <span className="testimonial-avatar" aria-hidden="true">
                LC
              </span>
              <div>
                <strong>Laura C.</strong>
                <span>Camisa Aurora</span>
              </div>
            </div>
          </article>
          <article className="testimonial-card">
            <div
              className="testimonial-stars"
              role="img"
              aria-label="Avaliação de cinco estrelas"
            >
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <blockquote>
              “A calça veste muito bem e combina com tudo. Foi uma ótima escolha
              para ter por muitos anos.”
            </blockquote>
            <div className="testimonial-author">
              <span className="testimonial-avatar" aria-hidden="true">
                MF
              </span>
              <div>
                <strong>Marina F.</strong>
                <span>Calça Amara</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section
        className="faq-section"
        id="perguntas"
        aria-labelledby="faq-title"
      >
        <div className="faq-intro">
          <span className="eyebrow">
            ESSAS SÃO AS PERGUNTAS MAIS FREQUENTES SOBRE A SERENA
          </span>
          <h2 id="faq-title">
            Perguntas
            <br />
            frequentes
          </h2>
        </div>
        <div className="faq-content">
          <div className="faq-list">
            {faqItems.map((item, index) => {
              const isOpen = openFaq === index;
              const answerId = `faq-answer-${index}`;
              return (
                <article
                  className={`faq-item${isOpen ? " is-open" : ""}`}
                  key={item.question}
                >
                  <button
                    className="faq-question"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span className="faq-number">{index + 1}.</span>
                    <span className="faq-question-text">{item.question}</span>
                    <span className="faq-toggle" aria-hidden="true">
                      {isOpen ? <Minus /> : <Plus />}
                    </span>
                  </button>
                  <div className="faq-answer" id={answerId} hidden={!isOpen}>
                    <p>{item.answer}</p>
                  </div>
                </article>
              );
            })}
          </div>
          <a className="faq-contact" href="mailto:oi@forma.com.br">
            <span>Não encontrou o que procura? Fale com a equipe</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="newsletter" id="essenciais">
        <div className="newsletter-mark">f.</div>
        <div className="newsletter-copy">
          <span className="eyebrow">CARTA DA FORMA</span>
          <h2>
            Um pouco de calma
            <br />
            na sua caixa de entrada.
          </h2>
          <p>
            Novidades, histórias e pequenos gestos. Sem excesso, prometemos.
          </p>
        </div>
        <form
          className="newsletter-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (email.trim()) setSubscribed(true);
          }}
        >
          <label className="sr-only" htmlFor="newsletter-email">
            Seu e-mail
          </label>
          <input
            id="newsletter-email"
            type="email"
            placeholder="Seu melhor e-mail"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" aria-label="Inscrever-se">
            <ArrowRight size={19} />
          </button>
          <span className="newsletter-feedback" aria-live="polite">
            {subscribed
              ? "Obrigada. Você está na lista."
              : "Ao se inscrever, você concorda com nossa política de privacidade."}
          </span>
        </form>
      </section>

      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#inicio" className="wordmark">
              forma<span>.</span>
              <small>ATELIER CONTEMPORÂNEO</small>
            </a>
            <p>
              Roupa com intenção.
              <br />
              Para a vida que acontece.
            </p>
            <a
              href="https://instagram.com"
              className="social-link"
              aria-label="Instagram da Forma"
            >
              <Camera size={17} /> Instagram <ArrowUpRight size={13} />
            </a>
          </div>
          <div className="footer-column">
            <span className="eyebrow">EXPLORE</span>
            <a href="#novidades">Novidades</a>
            <a href="#colecao">Coleções</a>
            <a href="#essenciais">Essenciais</a>
            <a href="#manifesto">Nossa essência</a>
          </div>
          <div className="footer-column">
            <span className="eyebrow">PRECISA DE AJUDA?</span>
            <a href="mailto:oi@forma.com.br">Fale com a gente</a>
            <a href="#footer">Entrega & devolução</a>
            <a href="#footer">Guia de tamanhos</a>
            <a href="#footer">Perguntas frequentes</a>
          </div>
          <div className="footer-column footer-contact">
            <span className="eyebrow">VISITE-NOS</span>
            <p>
              Rua Harmonia, 432
              <br />
              Vila Madalena · São Paulo
            </p>
            <a href="mailto:oi@forma.com.br">oi@forma.com.br</a>
          </div>
        </div>
        <div className="footer-bottom" id="footer">
          <span>© 2025 Forma Atelier. Feito com intenção no Brasil.</span>
          <div className="payment-methods">
            <span>VISA</span>
            <span>mastercard</span>
            <span>PIX</span>
          </div>
          <div>
            <a href="#footer">Privacidade</a>
            <a href="#footer">Termos</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
