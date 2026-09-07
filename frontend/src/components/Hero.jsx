import React from "react";
import { ArrowUpRight, Circle, GraduationCap, MapPin } from "lucide-react";
import { SITE } from "../data/site.js";
import Reveal from "./Reveal.jsx";
import TypedHeadline from "./TypedHeadline.jsx";

export default function Hero({ onNavigate }) {
  return (
    <header className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-24 grid md:grid-cols-2 gap-14 items-center">
      <div>
        <div className="section-label mono">
          <Circle size={8} fill="var(--accent-green)" color="var(--accent-green)" />
          open to internships &amp; opportunities
        </div>
        <p className="hero-kicker mono">SHUBHAM SHAH / PORTFOLIO 2026</p>
        <h1 className="font-bold" style={{ fontSize: "clamp(2.7rem, 7vw, 5.2rem)", lineHeight: 1.03, letterSpacing: "-0.04em" }}>
          <TypedHeadline />
        </h1>
        <p className="mt-3" style={{ fontSize: "1.05rem", color: "var(--accent-blue)", fontWeight: 600 }}>
          {SITE.role}
        </p>
        <p className="mt-5 max-w-md" style={{ color: "var(--text-muted)", fontSize: "16px", lineHeight: 1.7 }}>
          {SITE.tagline}
        </p>
        <div className="flex flex-wrap gap-3 mt-8">
          <button className="btn-primary" onClick={() => onNavigate("projects")}>
            View Projects <ArrowUpRight size={16} />
          </button>
          <button className="btn-ghost" onClick={() => onNavigate("contact")}>
            Let&apos;s connect <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-8 mono" style={{ color: "var(--text-muted)", fontSize: "13px" }}>
          <span className="flex items-center gap-2">
            <MapPin size={14} /> {SITE.location}
          </span>
          <span className="flex items-center gap-2">
            <GraduationCap size={14} /> BMSIT&amp;M
          </span>
        </div>
      </div>

      <Reveal delay={150}>
        <div className="hero-note">
          <span className="hero-note-number">01</span>
          <div>
            <p className="hero-note-title">Building useful things for the web.</p>
            <p className="hero-note-copy">Currently learning, experimenting, and looking for the next meaningful problem to solve.</p>
          </div>
        </div>
      </Reveal>
    </header>
  );
}
