import React from "react";
import { Sparkles } from "lucide-react";
import { SITE } from "../data/site.js";
import Reveal from "./Reveal.jsx";

export default function About() {
  return (
    <section id="about" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#6ec6ca" }} /> 01 — about
        </div>
      </Reveal>
      <div className="grid md:grid-cols-3 gap-12 mt-4">
        <Reveal className="md:col-span-2">
          <h2 className="font-bold text-2xl mb-5">A bit about me</h2>
          {SITE.about.map((p, i) => (
            <p key={i} style={{ color: "var(--text-muted)", lineHeight: 1.8, marginBottom: 14, fontSize: "15.5px" }}>
              {p}
            </p>
          ))}
          <div className="goal-banner mt-6">
            <Sparkles size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="mono" style={{ fontSize: "12px", color: "var(--accent)", marginBottom: 6, letterSpacing: "0.04em" }}>
                MY GOAL
              </div>
              <p style={{ color: "var(--text)", fontSize: "14.5px", lineHeight: 1.7 }}>{SITE.goal}</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="terminal-block">
            <span className="code-line tok-com">$ whoami --verbose</span>
            {SITE.facts.map((f) => (
              <span className="code-line" key={f.k}>
                <span className="tok-prop">{f.k}:</span> <span className="tok-str">{f.v}</span>
              </span>
            ))}
            <span className="code-line tok-com" style={{ marginTop: 12 }}>
              // currently learning
            </span>
            <div className="mt-2">
              {SITE.learning.map((item) => (
                <span key={item} className="skill-pill" style={{ display: "block", marginBottom: 6 }}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
