"use client";

import { useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { faqItems } from "@/lib/data-faq-questions";
import "./style.css";

export default function FaqComponent() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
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
  );
}
