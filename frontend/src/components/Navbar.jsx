import React, { useEffect, useState } from "react";
import { Github, Linkedin, Mail, Menu, Shield, X } from "lucide-react";
import { TABS } from "../data/site.js";
import { useSite } from "../context/SiteContext.jsx";

const ICONS = { Github, Linkedin, Mail };

export default function Navbar({ active, onNavigate, onOpenAdmin }) {
  const { site } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const socials = Array.isArray(site?.socials) ? site.socials : [];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  const handleAdmin = () => {
    setMenuOpen(false);
    if (onOpenAdmin) onOpenAdmin();
  };

  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <div
            className="mono px-4 py-2.5 font-semibold text-sm cursor-pointer"
            style={{ color: "var(--text)", borderRight: "1px solid var(--border)" }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            {site.name || "Shubham"}
          </div>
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
          {onOpenAdmin && (
            <button
              onClick={handleAdmin}
              className="icon-btn flex items-center gap-1.5 mono text-xs pl-2 border-l"
              style={{ borderColor: "var(--border)" }}
              title="Admin Panel"
            >
              <Shield size={14} />
              <span>admin</span>
            </button>
          )}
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
          {onOpenAdmin && (
            <button
              onClick={handleAdmin}
              className="tab-btn mono w-full text-left justify-start flex items-center gap-2"
              style={{ borderRight: "none", color: "var(--accent)" }}
            >
              <Shield size={14} />
              Admin Portal
            </button>
          )}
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
    </nav>
  );
}

