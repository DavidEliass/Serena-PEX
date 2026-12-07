"use client";

import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useBag } from "@/contexts/BagContext";

const NAV_CATEGORIES = [
  { label: "Blusas", slug: "blusas" },
  { label: "Calças", slug: "calcas" },
  { label: "Saias", slug: "saias" },
  { label: "Vestidos", slug: "vestidos" },
  { label: "Conjuntos", slug: "conjuntos" },
] as const;

export function NavComponent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalItems, openBag } = useBag();

  const handleToggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleOpenBag = () => {
    setMenuOpen(false);
    openBag();
  };

  return (
    <header className="site-header">
      <button
        type="button"
        className="mobile-menu icon-button"
        aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={menuOpen}
        onClick={handleToggleMenu}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <Link href="/" className="wordmark" onClick={() => setMenuOpen(false)}>
        Serena
      </Link>

      <nav
        className={menuOpen ? "main-nav is-open" : "main-nav"}
        aria-label="Navegação principal"
      >
        {NAV_CATEGORIES.map((item) => (
          <Link
            key={item.slug}
            href={`/produtos?categoria=${item.slug}`}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="header-actions">
        <button
          type="button"
          onClick={handleOpenBag}
          className="icon-button bag-action"
          aria-label={`Sacola, ${totalItems} itens`}
        >
          <ShoppingBag />
          {totalItems > 0 && <span className="bag-count">{totalItems}</span>}
        </button>
      </div>
    </header>
  );
}
