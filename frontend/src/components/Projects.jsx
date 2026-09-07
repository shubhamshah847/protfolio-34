import React, { useEffect, useState } from "react";
import { ExternalLink, Github } from "lucide-react";
import { SITE } from "../data/site.js";
import Reveal from "./Reveal.jsx";

const ACCENT_MAP = {
  coral: "var(--accent)",
  teal: "var(--accent-blue)",
  gold: "var(--accent-pink)",
  mint: "var(--accent-green)",
};

export default function Projects() {
  const [projects, setProjects] = useState(SITE.projects);

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "");
    fetch(`${apiUrl}/api/projects`)
      .then((response) => response.json())
      .then((result) => { if (result.ok && result.data?.length) setProjects(result.data); })
      .catch(() => {});
  }, []);

  return (
    <section id="projects" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#ff8a65" }} /> 02 — projects
        </div>
        <h2 className="font-bold text-2xl mb-10">Things I've built</h2>
      </Reveal>
      <div className="grid md:grid-cols-2 gap-6">
        {projects.map((p, i) => {
          const accentColor = ACCENT_MAP[p.accent] || "var(--accent)";
          return (
            <Reveal key={p.name} delay={i * 80}>
              <div className="project-card h-full flex flex-col" style={{ "--card-accent": accentColor }}>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg mb-2">{p.title}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "14.5px", lineHeight: 1.7, flexGrow: 1 }}>
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4 mb-5">
                    {p.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-5 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
                    <a href={p.github} className="project-link mono">
                      <Github size={14} /> source
                    </a>
                    <a href={p.live} className="project-link mono">
                      <ExternalLink size={14} /> live
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
