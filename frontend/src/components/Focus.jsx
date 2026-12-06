import React from "react";
import { BrainCircuit, Code2, GraduationCap } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";

const FOCUS_AREAS = [
  {
    icon: Code2,
    title: "Full-stack products",
    description: "Building responsive interfaces and connecting them to reliable APIs and data stores.",
  },
  {
    icon: BrainCircuit,
    title: "AI-powered experiences",
    description: "Exploring generative AI and practical ways to make applications more useful.",
  },
  {
    icon: GraduationCap,
    title: "Strong foundations",
    description: "Growing my understanding of data structures, core computer science, and software design.",
  },
];

export default function Focus() {
  return (
    <section id="focus" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "var(--accent)" }} /> 05 — current focus
        </div>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <h2 className="font-bold text-2xl sm:text-3xl tracking-tight">Curious by default. Building with purpose.</h2>
            <p className="mt-3 max-w-2xl" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
              The areas I am investing time in right now, and the skills I am steadily growing.
            </p>
          </div>
          <span className="mono text-xs" style={{ color: "var(--accent-green)" }}>LEARNING IN PUBLIC</span>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-3 gap-6">
        {FOCUS_AREAS.map(({ icon: Icon, title, description }, index) => (
          <Reveal key={title} delay={index * 90}>
            <TiltCard className="minimal-card h-full">
              <div
                className="mb-4 inline-flex w-10 h-10 items-center justify-center rounded-lg border"
                style={{ borderColor: "var(--border)", background: "var(--bg-2)", color: "var(--text)" }}
              >
                <Icon size={19} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-sm" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>{description}</p>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
