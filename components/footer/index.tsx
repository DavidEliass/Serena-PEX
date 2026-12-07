"use client";
import "./style.css";

import { ArrowUpRight, Camera } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-left">
          <div className="footer-brand">
            <a href="#inicio" className="wordmark">
              Serena<span>.</span>
            </a>
            <p className="tagline">Porque vestir-se bem é sentir-se bem.</p>
            <a
              href="https://www.instagram.com/useserena.pira/"
              target="_blank"
              rel="noreferrer"
              className="social-link"
              aria-label="Instagram da Serena"
            >
              <Camera size={17} /> Instagram <ArrowUpRight size={13} />
            </a>
          </div>
        </div>

        <div className="footer-right">
          <div className="footer-column">
            <span className="eyebrow">EXPLORE</span>
            <a href="/produtos">Todos os produtos</a>
            <a href="/produtos?categoria=blusas/">Blusas</a>
            <a href="/produtos?categoria=saias/">Saias</a>
            <a href="/produtos?categoria=vestidos/">Vestidos</a>
            <a href="/produtos?categoria=conjutos/">Conjuntos</a>
          </div>

          <div className="footer-column">
            <span className="eyebrow">PRECISA DE AJUDA?</span>
            <a href="https://www.instagram.com/useserena.pira/">
              Fale com a gente
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
