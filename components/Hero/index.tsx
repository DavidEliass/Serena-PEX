"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import "./style.css";

type HeroProps = {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  captionIndex?: string;
  captionText?: string;
  stampTitle?: string;
  stampSubtitle?: string;
};

export function HeroComponent({
  eyebrow = "CONFORTO • ELEGÂNCIA • QUALIDADE",
  title = "Porque vestir-se bem é",
  highlight = "sentir-se bem.",
  ctaLabel = "Explorar coleção",
  ctaHref = "/produtos",
  imageSrc = "/atelier-hero.png",
  imageAlt = "Peças da coleção Serena da Forma Atelier em composição editorial",
}: HeroProps) {
  return (
    <section
      className="hero"
      id="inicio"
      aria-label="Destaque da coleção Serena"
    >
      <div className="hero-copy">
        <span className="hero-eyebrow">{eyebrow}</span>

        <h1>
          {title} {highlight && <em>{highlight}</em>}
        </h1>

        <a className="button button-dark" href={ctaHref}>
          {ctaLabel} <ArrowRight size={16} />
        </a>
      </div>

      <div className="hero-image-wrap">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="(max-width: 900px) 100vw, 55vw"
          className="hero-image"
        />
      </div>
    </section>
  );
}
