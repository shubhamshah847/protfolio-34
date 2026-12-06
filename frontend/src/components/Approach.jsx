import React from "react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";

const PILLARS = [
  {
    number: "01",
    title: "Product thinking",
    description:
      "I focus on solving real user problems, not just making interfaces look polished.",
  },
  {
    number: "02",
    title: "Full-stack execution",
    description:
      "I can move from UI, to APIs, to databases, and keep the whole product consistent.",
  },
  {
    number: "03",
    title: "Curiosity-driven build",
    description:
      "I like experimenting with AI, workflows, and modern tools to build smarter products.",
  },
];

export default function Approach() {
  return (
    <section
      id="approach"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20"
      style={{ borderColor: "var(--border)" }}
    >
      <Reveal>
        <div className="max-w-2xl mb-12">
          <div className="section-label mono">
            <span className="tab-dot" style={{ background: "var(--accent)" }} /> 04 — approach
          </div>
          <h2 className="font-bold text-2xl sm:text-3xl tracking-tight">
            How I turn an idea into something useful.
          </h2>
          <p className="mt-3" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
            A practical, curious approach: understand the problem, build the right foundations, then keep improving with feedback.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-3">
        {PILLARS.map((pillar, index) => (
          <Reveal key={pillar.number} delay={index * 90}>
            <TiltCard className="minimal-card h-full">
              <span className="mono text-xs font-semibold" style={{ color: "var(--text)" }}>
                {pillar.number}
              </span>
              <h3 className="text-lg font-semibold mt-3 mb-2">{pillar.title}</h3>
              <p className="text-sm" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
                {pillar.description}
              </p>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
