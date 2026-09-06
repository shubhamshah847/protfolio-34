import React, { useEffect, useState } from "react";
import { Github, Linkedin, Mail, Menu, X } from "lucide-react";
import { SITE, TABS } from "../data/site.js";

const ICONS = { Github, Linkedin, Mail };
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Navbar({ active, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  const handleLogoClick = async () => {
    const nextClicks = logoClicks + 1;
    setLogoClicks(nextClicks);

    if (nextClicks !== 3) return;

    const password = window.prompt("Private access password:");
    setLogoClicks(0);
    if (!password) return;

    try {
      const response = await fetch(`${API_URL}/messages/access`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clicks: nextClicks, password }),
      });
      if (!response.ok) return;
      window.location.assign(`${API_URL}/messages`);
    } catch (_error) {}
  };

  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <button
            type="button"
            onClick={handleLogoClick}
            className="mono px-4 py-2.5 font-semibold text-sm"
            style={{ color: "var(--text)", borderRight: "1px solid var(--border)", background: "transparent", borderTop: 0, borderBottom: 0, borderLeft: 0, cursor: "pointer" }}
            aria-label="Portfolio home"
          >
            <span style={{ color: "var(--accent)" }}>&lt;</span>
            {SITE.name}
            <span style={{ color: "var(--accent)" }}>/&gt;</span>
          </button>
          <div className="hidden md:flex">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => handleNav(t.id)}
                className={`tab-btn mono ${active === t.id ? "active" : ""}`}
                style={{ "--dot": t.dot }}
              >
                <span className="tab-dot" style={{ background: t.dot }} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 pr-5">
          {SITE.socials.map((s) => {
            const Icon = ICONS[s.icon];
            return (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={s.label}>
                <Icon size={17} />
              </a>
            );
          })}
        </div>

        <button className="md:hidden p-3 icon-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden flex flex-col border-t" style={{ borderColor: "var(--border)" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => handleNav(t.id)}
              className={`tab-btn mono w-full text-left justify-start ${active === t.id ? "active" : ""}`}
              style={{ "--dot": t.dot, borderRight: "none" }}
            >
              <span className="tab-dot" style={{ background: t.dot }} />
              {t.label}
            </button>
          ))}
          <div className="flex items-center gap-5 px-4 py-4">
            {SITE.socials.map((s) => {
              const Icon = ICONS[s.icon];
              return (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={s.label}>
                  <Icon size={18} />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
