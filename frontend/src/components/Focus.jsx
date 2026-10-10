import React from "react";
import { BrainCircuit, Code2, GraduationCap } from "lucide-react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

const FOCUS_AREAS = [
  {
    icon: Code2,
    title: "Full-stack products",
    description: "Building responsive interfaces and connecting them to reliable APIs and data stores.",
    color: "#6ec6ca",
  },
  {
    icon: BrainCircuit,
    title: "AI-powered experiences",
    description: "Exploring generative AI and practical ways to make applications more useful.",
    color: "#b69cff",
  },
  {
    icon: GraduationCap,
    title: "Strong foundations",
    description: "Growing my understanding of data structures, core computer science, and software design.",
    color: "#8bd3a0",
  },
];

export default function Focus() {
  const { site } = useSite();
  const learningItems = Array.isArray(site?.learning) ? site.learning : [];

  return (
    <section id="focus" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-24" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#b69cff" }} /> 04 — current focus
        </div>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <h2 className="font-bold text-2xl sm:text-3xl tracking-tight">Curious by default. Building with purpose.</h2>
            <p className="mt-3 max-w-2xl" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
              The areas I am investing time in right now, and the skills I am steadily growing.
            </p>
          </div>
          <span className="mono text-xs" style={{ color: "var(--accent-green)" }}>LEARNING IN PUBLIC</span>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-3 gap-5">
        {FOCUS_AREAS.map(({ icon: Icon, title, description, color }, index) => (
          <Reveal key={title} delay={index * 80}>
            <article className="h-full rounded-2xl border p-6 bg-white/[0.02]" style={{ borderColor: "var(--border)" }}>
              <div className="mb-5 inline-flex w-11 h-11 items-center justify-center rounded-xl" style={{ background: `${color}1f`, color }}>
                <Icon size={21} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-sm" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>{description}</p>
            </article>
          </Reveal>
        ))}
      </div>

      {learningItems.length > 0 && (
        <Reveal delay={120}>
          <div className="mt-7 rounded-2xl border p-5 sm:p-6" style={{ borderColor: "var(--border)", background: "rgba(255, 255, 255, 0.02)" }}>
            <p className="mono text-xs mb-4" style={{ color: "var(--text-muted)" }}>ON MY LEARNING LIST</p>
            <div className="flex flex-wrap gap-2">
              {learningItems.map((item) => <span key={item} className="skill-pill">{item}</span>)}
            </div>
          </div>
        </Reveal>
      )}
    </section>
  );
}
