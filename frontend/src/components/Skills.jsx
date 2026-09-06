import React from "react";
import { SITE } from "../data/site.js";
import Reveal from "./Reveal.jsx";

export default function Skills() {
  return (
    <section id="skills" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#8bd3a0" }} /> 03 — skills
        </div>
        <h2 className="font-bold text-2xl mb-10">Tools of the trade</h2>
      </Reveal>
      <div className="grid md:grid-cols-2 gap-6">
        {Object.entries(SITE.skills).map(([category, items], i) => (
          <Reveal key={category} delay={i * 80}>
            <div className="terminal-block">
              <span className="code-line tok-com">// {category}</span>
              <div className="mt-2">
                {items.map((skill) => (
                  <span key={skill} className="skill-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
