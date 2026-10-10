import React from "react";
import { ExternalLink, Github } from "lucide-react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

const ACCENT_MAP = {
  coral: "var(--accent)",
  teal: "var(--accent-blue)",
  gold: "var(--accent-pink)",
  mint: "var(--accent-green)",
  blue: "var(--accent-blue)",
  red: "#ef4444",
  purple: "#8b5cf6",
};

export default function Projects() {
  const { projects } = useSite();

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
          const accentColor = ACCENT_MAP[p.accent] || p.accent || "var(--accent)";
          const githubUrl = typeof p.github === "string" && p.github.trim() && p.github !== "#" ? p.github : "";
          const liveUrl = typeof p.live === "string" && p.live.trim() && p.live !== "#" ? p.live : "";
          const tagsList = Array.isArray(p.tags)
            ? p.tags
            : typeof p.tags === "string"
            ? p.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [];
          return (
            <Reveal key={p.id || p.name || i} delay={i * 80}>
              <div className="project-card h-full flex flex-col overflow-hidden" style={{ "--card-accent": accentColor }}>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-semibold text-lg mb-2">{p.title}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "14.5px", lineHeight: 1.7, flexGrow: 1 }}>
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4 mb-5">
                    {tagsList.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-5 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
                    {githubUrl && (
                      <a href={githubUrl} target="_blank" rel="noreferrer" className="project-link mono">
                        <Github size={14} /> source
                      </a>
                    )}
                    {liveUrl && (
                      <a href={liveUrl} target="_blank" rel="noreferrer" className="project-link mono">
                        <ExternalLink size={14} /> live
                      </a>
                    )}
                    {!githubUrl && !liveUrl && <span className="mono text-xs" style={{ color: "var(--text-muted)" }}>Links coming soon</span>}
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
