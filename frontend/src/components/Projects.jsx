import React from "react";
import { ArrowUpRight, Github } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function Projects() {
  const { projects } = useSite();

  return (
    <section id="projects" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="mono text-[11px] uppercase tracking-widest mb-2" style={{ color: "var(--text-muted)" }}>
              SELECTED WORK / {new Date().getFullYear()}
            </p>
            <h2 className="font-bold text-3xl sm:text-4xl tracking-tight">
              Things I&apos;ve <span className="underline decoration-2 underline-offset-8">built.</span>
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm max-w-xs" style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
              A curated selection of builds, experiments, and active systems.
            </p>
            <span className="mono text-[11px] px-3 py-1.5 rounded-full border shrink-0" style={{ borderColor: "var(--border)", color: "var(--text)" }}>
              {String(projects.length).padStart(2, "0")} / LIVE
            </span>
          </div>
        </div>
      </Reveal>

      {projects.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          No projects listed yet.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p, i) => {
            const githubUrl = typeof p.github === "string" && p.github.trim() && p.github !== "#" ? p.github : "";
            const liveUrl = typeof p.live === "string" && p.live.trim() && p.live !== "#" ? p.live : "";
            const tagsList = Array.isArray(p.tags)
              ? p.tags
              : typeof p.tags === "string"
              ? p.tags.split(",").map((t) => t.trim()).filter(Boolean)
              : [];
            const projectNum = String(i + 1).padStart(2, "0");

            return (
              <Reveal key={p.id || p.name || i} delay={i * 90}>
                <TiltCard className="project-card h-full flex flex-col">
                  <div className="project-window-bar">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-zinc-300" />
                      <span className="w-2 h-2 rounded-full bg-zinc-300" />
                      <span className="w-2 h-2 rounded-full bg-zinc-300" />
                    </div>
                    <span className="mono text-[10px] px-2 py-0.5 rounded-full border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
                      BUILD // {projectNum}
                    </span>
                  </div>

                  <div className="project-preview-strip">
                    <span className="mono text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      {p.name || `project-${projectNum}`}
                    </span>
                    <div className="font-semibold text-sm truncate mt-1" style={{ color: "var(--text)" }}>
                      {p.title}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between mono text-[11px] mb-2" style={{ color: "var(--text-muted)" }}>
                      <span>PROJECT // {projectNum}</span>
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{p.title}</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: 1.7, flexGrow: 1 }}>
                      {p.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-4 mb-5">
                      {tagsList.map((tag) => (
                        <span key={tag} className="tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
                      {githubUrl ? (
                        <a href={githubUrl} target="_blank" rel="noreferrer" className="project-link mono">
                          <Github size={14} /> Code
                        </a>
                      ) : (
                        <span className="mono text-xs" style={{ color: "var(--text-muted)" }}>
                          {liveUrl ? "Private repo" : "Links coming soon"}
                        </span>
                      )}

                      {liveUrl && (
                        <a href={liveUrl} target="_blank" rel="noreferrer" className="project-visit-btn mono">
                          Visit <ArrowUpRight size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
