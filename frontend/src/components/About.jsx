import React from "react";
import { Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function About() {
  const { site } = useSite();
  const aboutParagraphs = Array.isArray(site.about) ? site.about : [site.about].filter(Boolean);
  const rawFacts = Array.isArray(site.facts) ? site.facts : [];
  const facts = rawFacts.map((f) => {
    if (f.k === "education" && site.education) return { ...f, v: site.education };
    if (f.k === "location" && site.location) return { ...f, v: site.location };
    return f;
  });
  const learningItems = Array.isArray(site.learning) ? site.learning : [];

  return (
    <section id="about" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#6ec6ca" }} /> 01 — about
        </div>
      </Reveal>
      <div className="grid md:grid-cols-3 gap-10 md:gap-12 mt-4">
        <Reveal className="md:col-span-2">
          <h2 className="font-bold text-2xl mb-5">A bit about me</h2>
          {aboutParagraphs.map((p, i) => (
            <p key={i} style={{ color: "var(--text-muted)", lineHeight: 1.8, marginBottom: 14, fontSize: "15.5px" }}>
              {p}
            </p>
          ))}
          {site.goal && (
            <div className="goal-banner mt-6">
              <Sparkles size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="mono" style={{ fontSize: "12px", color: "var(--accent)", marginBottom: 6, letterSpacing: "0.04em" }}>
                  MY GOAL
                </div>
                <p style={{ color: "var(--text)", fontSize: "14.5px", lineHeight: 1.7 }}>{site.goal}</p>
              </div>
            </div>
          )}
        </Reveal>
        <Reveal delay={100}>
          <div className="about-details">
            {facts.map((f) => (
              <div className="about-detail" key={f.k}>
                <span>{f.k}</span>
                <strong>{f.v}</strong>
              </div>
            ))}
            {learningItems.length > 0 && (
              <div className="about-learning">
                <span>Currently learning</span>
                <div className="flex flex-wrap gap-2 mt-3">
                  {learningItems.map((item) => (
                    <span key={item} className="skill-pill">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

