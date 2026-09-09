import React from "react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function Skills() {
  const { site } = useSite();
  const skillsData = site?.skills && typeof site.skills === "object" ? site.skills : {};

  return (
    <section id="skills" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#8bd3a0" }} /> 03 — skills
        </div>
        <h2 className="font-bold text-2xl mb-10">Tools of the trade</h2>
      </Reveal>
      <div className="grid md:grid-cols-2 gap-6">
        {Object.entries(skillsData).map(([category, items], i) => {
          const list = Array.isArray(items) ? items : [];
          if (list.length === 0) return null;
          return (
            <Reveal key={category} delay={i * 80}>
              <div className="terminal-block">
                <span className="code-line tok-com">// {category}</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {list.map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

