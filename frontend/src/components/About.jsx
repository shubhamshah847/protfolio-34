import React from "react";
import { ArrowUpRight, Compass, Cpu, GraduationCap, MapPin, Sparkles, Target } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";
import { useSite } from "../context/SiteContext.jsx";

const FACT_ICONS = {
  education: GraduationCap,
  focus: Compass,
  exploring: Cpu,
  location: MapPin,
  goal: Target,
};

export default function About() {
  const { site } = useSite();
  const aboutParagraphs = Array.isArray(site.about) ? site.about : [site.about].filter(Boolean);
  const rawFacts = Array.isArray(site.facts) ? site.facts : [];
  const facts = rawFacts
    .filter((f) => String(f.k || "").toLowerCase() !== "goal")
    .map((f) => {
      if (f.k === "education" && site.education) return { ...f, v: site.education };
      if (f.k === "location" && site.location) return { ...f, v: site.location };
      return f;
    });
  const learningItems = Array.isArray(site.learning) ? site.learning : [];
  const highlights = Array.isArray(site.highlights) ? site.highlights : [];

  return (
    <section
      id="about"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20"
      style={{ borderColor: "var(--border)" }}
    >
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="section-label mono">
              <span className="tab-dot" style={{ background: "var(--accent)" }} /> 01 — about
            </div>
            <h2 className="font-bold text-3xl sm:text-4xl tracking-tight">
              A bit <span className="underline decoration-2 underline-offset-8">about me.</span>
            </h2>
          </div>
          <span
            className="mono text-[11px] px-3 py-1.5 rounded-full border self-start sm:self-auto"
            style={{ borderColor: "var(--border)", color: "var(--text-muted)", background: "var(--bg-2)" }}
          >
            {site.location || "Bengaluru, India"} · CS Engineering
          </span>
        </div>
      </Reveal>

      {/* Modern Bento Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Story + Highlights Bento Card */}
        <Reveal className="lg:col-span-7 flex">
          <TiltCard maxTilt={2} className="about-bento-card w-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b" style={{ borderColor: "var(--border)" }}>
                <span className="mono text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  PROFILE // STORY
                </span>
                <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                  01 / INTRO
                </span>
              </div>

              <div className="space-y-4">
                {aboutParagraphs.map((p, i) => (
                  <p
                    key={i}
                    className={i === 0 ? "about-lead-copy" : "about-body-copy"}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>

            {highlights.length > 0 && (
              <div className="grid sm:grid-cols-3 gap-3 mt-8 pt-6 border-t" style={{ borderColor: "var(--border)" }}>
                {highlights.map((item) => (
                  <div key={item.label} className="about-metric-tile">
                    <span className="mono text-[10px] uppercase tracking-wider block" style={{ color: "var(--text-muted)" }}>
                      {item.label}
                    </span>
                    <strong className="text-sm font-semibold block mt-1" style={{ color: "var(--text)" }}>
                      {item.value}
                    </strong>
                    <span className="text-xs block mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {item.detail}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </TiltCard>
        </Reveal>

        {/* Right Stack: Snapshot Facts + Monochrome Dark Goal Card */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <Reveal delay={90}>
            <TiltCard maxTilt={2.5} className="about-bento-card">
              <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                <span className="mono text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  SNAPSHOT // SPECS
                </span>
                <ArrowUpRight size={14} style={{ color: "var(--text-muted)" }} />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {facts.map((f) => {
                  const Icon = FACT_ICONS[String(f.k || "").toLowerCase()] || Compass;
                  return (
                    <div key={f.k} className="about-spec-row">
                      <span className="about-spec-icon" aria-hidden="true">
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0">
                        <span className="mono text-[10px] uppercase tracking-wider block" style={{ color: "var(--text-muted)" }}>
                          {f.k}
                        </span>
                        <strong className="text-sm font-semibold block mt-0.5" style={{ color: "var(--text)" }}>
                          {f.v}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TiltCard>
          </Reveal>

          {site.goal && (
            <Reveal delay={150} className="flex-1 flex">
              <TiltCard maxTilt={2.5} className="about-goal-dark w-full flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 mono text-[10.5px] uppercase tracking-widest text-zinc-400">
                    <Sparkles size={13} className="text-white" /> MY GOAL
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <p className="text-sm sm:text-[15px] text-zinc-100 leading-relaxed font-medium">
                  {site.goal}
                </p>
              </TiltCard>
            </Reveal>
          )}
        </div>

        {/* Full-Width Learning Ribbon */}
        {learningItems.length > 0 && (
          <Reveal delay={180} className="lg:col-span-12">
            <div className="about-learning-bar">
              <div className="flex items-center gap-2 shrink-0">
                <span className="nav-status-dot" />
                <span className="mono text-[11px] uppercase tracking-wider font-semibold" style={{ color: "var(--text)" }}>
                  Currently learning
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {learningItems.map((item, idx) => (
                  <span key={item} className="about-learning-chip mono">
                    <span className="text-[10px] text-zinc-400 mr-1.5">{String(idx + 1).padStart(2, "0")}</span>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
