import React, { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, GraduationCap, Layers, MapPin, Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";
import TypedHeadline from "./TypedHeadline.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function Hero({ onNavigate }) {
  const { site, projects } = useSite();
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      if (orb1Ref.current) {
        orb1Ref.current.style.transform = `translate3d(${currentX * 26}px, ${currentY * 22}px, 0)`;
      }
      if (orb2Ref.current) {
        orb2Ref.current.style.transform = `translate3d(${currentX * -20}px, ${currentY * -18}px, 0)`;
      }

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handleMouseMove = (e) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      targetY = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const topSkills = Array.isArray(site?.skills?.frontend) || Array.isArray(site?.skills?.backend)
    ? [...(site?.skills?.frontend || []).slice(0, 2), ...(site?.skills?.backend || []).slice(0, 2)]
    : ["React", "Node.js", "MongoDB", "GenAI"];

  return (
    <header className="relative overflow-hidden z-10 max-w-6xl mx-auto px-6 pt-14 md:pt-20 pb-20 md:pb-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      <div ref={orb1Ref} className="hero-blur-orb hero-blur-orb-1" aria-hidden="true" />
      <div ref={orb2Ref} className="hero-blur-orb hero-blur-orb-2" aria-hidden="true" />

      {/* Left Main Introduction */}
      <div className="lg:col-span-7 relative z-10">
        <Reveal>
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="hero-status-pill mono">
              <span className="nav-status-dot" />
              {site.status || "open to internships & opportunities"}
            </span>
            <span className="mono text-[11px] tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
              {(site.name || "SHUBHAM").toUpperCase()} / {new Date().getFullYear()}
            </span>
          </div>

          {site.avatar && (
            <div className="hero-avatar-box">
              <img src={site.avatar} alt={site.name || "Profile"} className="hero-avatar-img" />
              <span className="hero-avatar-status" />
            </div>
          )}

          <h1
            className="font-bold hero-main-heading"
            style={{ fontSize: "clamp(2.3rem, 5.5vw, 4.5rem)", lineHeight: 1.04, letterSpacing: "-0.04em" }}
          >
            <TypedHeadline />
          </h1>

          <p className="mt-4 text-base sm:text-lg font-semibold" style={{ color: "var(--text)" }}>
            {site.role}
          </p>

          <p className="mt-4 max-w-xl" style={{ color: "var(--text-muted)", fontSize: "15.5px", lineHeight: 1.75 }}>
            {site.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-8">
            <button className="btn-primary" onClick={() => onNavigate("projects")}>
              View Projects <ArrowUpRight size={16} />
            </button>
            <button className="btn-ghost" onClick={() => onNavigate("contact")}>
              Let&apos;s connect <ArrowUpRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("about")}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium mono hover:underline bg-transparent border-0 cursor-pointer"
              style={{ color: "var(--text-muted)" }}
            >
              Read story <ArrowDown size={13} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 mt-8">
            <span className="hero-meta-chip mono">
              <MapPin size={13} /> {site.location || "Bengaluru, India"}
            </span>
            <span className="hero-meta-chip mono">
              <GraduationCap size={13} /> {site.education || "BMS Institute of Technology and Management (BMSIT&M)"}
            </span>
          </div>
        </Reveal>
      </div>

      {/* Right Interactive Monochrome Bento Card */}
      <Reveal delay={140} className="lg:col-span-5 relative z-10">
        <TiltCard maxTilt={2.5} className="hero-bento-card">
          <div className="project-window-bar">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-300" />
                <span className="w-2 h-2 rounded-full bg-zinc-300" />
                <span className="w-2 h-2 rounded-full bg-zinc-300" />
              </div>
              <span className="mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                NOW // {new Date().getFullYear()}
              </span>
            </div>
            <span className="mono text-[10px] px-2 py-0.5 rounded-full border" style={{ borderColor: "var(--border)", color: "var(--text)" }}>
              01
            </span>
          </div>

          <div className="p-6">
            <div className="inline-flex items-center gap-1.5 mono text-[10.5px] uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              <Sparkles size={12} /> Current Focus
            </div>
            <h2 className="text-xl font-bold leading-snug" style={{ color: "var(--text)" }}>
              {site.heroNoteTitle || "Building useful things for the web."}
            </h2>
            <p className="text-sm mt-2.5" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
              {site.heroNoteCopy || "Currently learning, experimenting, and looking for the next meaningful problem to solve."}
            </p>

            <div className="grid grid-cols-2 gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => onNavigate("projects")}
                className="hero-mini-stat text-left"
              >
                <span className="mono text-[10px] uppercase tracking-wider block" style={{ color: "var(--text-muted)" }}>
                  Shipped
                </span>
                <strong className="text-lg font-bold block mt-0.5" style={{ color: "var(--text)" }}>
                  {String(projects.length).padStart(2, "0")} Builds
                </strong>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("skills")}
                className="hero-mini-stat text-left"
              >
                <span className="mono text-[10px] uppercase tracking-wider block" style={{ color: "var(--text-muted)" }}>
                  Stack
                </span>
                <strong className="text-sm font-semibold block mt-1.5 truncate" style={{ color: "var(--text)" }}>
                  Full-Stack + AI
                </strong>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
              {topSkills.map((skill) => (
                <span key={skill} className="tag-pill text-[11px]">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("showcase")}
            className="hero-card-footer mono"
          >
            <span className="flex items-center gap-2">
              <Layers size={13} /> Explore visual showcase
            </span>
            <ArrowUpRight size={14} />
          </button>
        </TiltCard>
      </Reveal>
    </header>
  );
}
