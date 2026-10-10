import React from "react";
import { ArrowDown, ArrowUpRight, Circle, GraduationCap, MapPin } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TypedHeadline from "./TypedHeadline.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function Hero({ onNavigate }) {
  const { site } = useSite();

  return (
    <header className="relative z-10 max-w-6xl mx-auto px-6 pt-16 md:pt-20 pb-20 md:pb-24 grid md:grid-cols-2 gap-10 md:gap-14 items-center">
      <div>
        <div className="section-label mono">
          <Circle size={8} fill="var(--accent-green)" color="var(--accent-green)" />
          {site.status || "open to internships & opportunities"}
        </div>
        {site.avatar && (
          <div className="hero-avatar-box">
            <img src={site.avatar} alt={site.name || "Profile"} className="hero-avatar-img" />
            <span className="hero-avatar-status" />
          </div>
        )}
        <p className="hero-kicker mono">
          {(site.name || "SHUBHAM").toUpperCase()} / PORTFOLIO {new Date().getFullYear()}
        </p>

        <h1
          className="font-bold hero-main-heading"
          style={{ fontSize: "clamp(2.2rem, 6.5vw, 5rem)", lineHeight: 1.05, letterSpacing: "-0.04em" }}
        >
          <TypedHeadline />
        </h1>
        <p className="mt-3" style={{ fontSize: "1.05rem", color: "var(--accent-blue)", fontWeight: 600 }}>
          {site.role}
        </p>
        <p className="mt-5 max-w-md" style={{ color: "var(--text-muted)", fontSize: "16px", lineHeight: 1.7 }}>
          {site.tagline}
        </p>
        <div className="flex flex-wrap gap-3 mt-8">
          <button className="btn-primary" onClick={() => onNavigate("projects")}>
            View Projects <ArrowUpRight size={16} />
          </button>
          <button className="btn-ghost" onClick={() => onNavigate("about")}>
            Read my story <ArrowDown size={16} />
          </button>
          <button className="btn-ghost" onClick={() => onNavigate("contact")}>
            Let&apos;s connect <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-8 mono" style={{ color: "var(--text-muted)", fontSize: "13px" }}>
          <span className="flex items-center gap-2">
            <MapPin size={14} /> {site.location}
          </span>
          <span className="flex items-center gap-2">
            <GraduationCap size={14} /> {site.education || "BMSIT&M"}
          </span>
        </div>
      </div>

      <Reveal delay={150}>
        <div className="hero-note">
          <span className="hero-note-number">01</span>
          <div>
            <p className="hero-note-title">{site.heroNoteTitle || "Building useful things for the web."}</p>
            <p className="hero-note-copy">
              {site.heroNoteCopy || "Currently learning, experimenting, and looking for the next meaningful problem to solve."}
            </p>
          </div>
        </div>
      </Reveal>
    </header>
  );
}

