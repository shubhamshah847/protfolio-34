import React, { useEffect, useState } from "react";
import { Code2, Github, Linkedin, Mail, Menu, X } from "lucide-react";
import { TABS } from "../data/site.js";
import { useSite } from "../context/SiteContext.jsx";
import { useScrollProgress } from "../hooks/useScrollProgress.js";

const ICONS = { Github, Linkedin, Mail };

export default function Navbar({ active, onNavigate }) {
  const { site } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollProgress = useScrollProgress();
  const socials = Array.isArray(site?.socials) ? site.socials : [];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <button
            type="button"
            className="flex items-center gap-2.5 px-4 py-2.5 cursor-pointer bg-transparent border-0 text-left"
            style={{ color: "var(--text)", borderRight: "1px solid var(--border)" }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <span className="nav-brand-badge" aria-hidden="true">
              <Code2 size={14} />
            </span>
            <span className="leading-tight">
              <span className="mono font-semibold text-sm block">{site.name || "Shubham"}</span>
              <span className="mono text-[10px] block" style={{ color: "var(--text-muted)" }}>
                portfolio
              </span>
            </span>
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
          <span className="nav-status mono">
            <span className="nav-status-dot" /> available
          </span>
          {socials.map((s) => {
            const Icon = ICONS[s.icon] || Mail;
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
        <div className="md:hidden flex flex-col border-t bg-white/95 backdrop-blur-md" style={{ borderColor: "var(--border)" }}>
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
            {socials.map((s) => {
              const Icon = ICONS[s.icon] || Mail;
              return (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={s.label}>
                  <Icon size={18} />
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div className="nav-progress-track" aria-hidden="true">
        <div className="nav-progress-fill" style={{ width: `${scrollProgress}%` }} />
      </div>
    </nav>
  );
}
