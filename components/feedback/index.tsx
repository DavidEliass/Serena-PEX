"use client";
import "./style.css";

export default function Feedback() {
  return (
    <>
      <section
        className="categories-section section-shell"
        id="colecao"
      ></section>

      <section
        className="testimonials-section"
        id="depoimentos"
        aria-labelledby="testimonials-title"
      >
        <div className="testimonials-heading">
          <span className="eyebrow">O que estão falando da gente </span>
          <h2 id="testimonials-title">A EXPERIÊNCIA DE QUEM VESTE</h2>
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
    </>
  );
}
