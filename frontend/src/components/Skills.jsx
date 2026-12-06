import React, { useMemo, useState } from "react";
import { Cpu, Layers, Server, Sparkles, Terminal, Wrench } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";
import { useSite } from "../context/SiteContext.jsx";

const CATEGORY_META = {
  languages: { label: "Languages", icon: Terminal, note: "Core programming & problem solving" },
  frontend: { label: "Frontend", icon: Layers, note: "Responsive UI & interactive web apps" },
  backend: { label: "Backend & DB", icon: Server, note: "APIs, auth & persistent data" },
  tools: { label: "Tools", icon: Wrench, note: "Version control & dev workflow" },
  exploring: { label: "Exploring", icon: Sparkles, note: "AI workflows & cloud engineering" },
};

export default function Skills() {
  const { site } = useSite();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = useMemo(() => {
    const raw = site?.skills && typeof site.skills === "object" ? site.skills : {};
    return Object.entries(raw)
      .map(([key, items]) => ({
        key,
        label: CATEGORY_META[key]?.label || key,
        note: CATEGORY_META[key]?.note || "Technologies & workflows",
        icon: CATEGORY_META[key]?.icon || Cpu,
        items: Array.isArray(items) ? items.filter(Boolean) : [],
      }))
      .filter((cat) => cat.items.length > 0);
  }, [site?.skills]);

  const totalSkills = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.items.length, 0),
    [categories]
  );

  const visibleCategories =
    selectedCategory === "all"
      ? categories
      : categories.filter((c) => c.key === selectedCategory);

  return (
    <section
      id="skills"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20"
      style={{ borderColor: "var(--border)" }}
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="section-label mono">
              <span className="tab-dot" style={{ background: "var(--accent)" }} /> 06 — skills
            </div>
            <h2 className="font-bold text-3xl sm:text-4xl tracking-tight">
              Tools of the <span className="underline decoration-2 underline-offset-8">trade.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
              Technologies I use to design, ship, and scale full-stack products — filter by stack layer below.
            </p>
          </div>

          <span
            className="mono text-[11px] px-3 py-1.5 rounded-full border self-start md:self-auto"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            {String(totalSkills).padStart(2, "0")} TOOLS
          </span>
        </div>
      </Reveal>

      {/* Interactive Category Filter Bar */}
      {categories.length > 1 && (
        <Reveal delay={60}>
          <div className="skills-filter-bar mb-8" role="tablist" aria-label="Filter skills by category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`skills-filter-tab mono ${selectedCategory === "all" ? "active" : ""}`}
            >
              <span>All</span>
              <span className="skills-filter-count">{totalSkills}</span>
            </button>
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`skills-filter-tab mono ${isActive ? "active" : ""}`}
                >
                  <span>{cat.label}</span>
                  <span className="skills-filter-count">{cat.items.length}</span>
                </button>
              );
            })}
          </div>
        </Reveal>
      )}

      {/* Modern Bento Skills Matrix */}
      <div
        key={selectedCategory}
        className={`grid gap-5 skills-matrix-animate ${
          visibleCategories.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        {visibleCategories.map((cat, idx) => {
          const Icon = cat.icon;
          const isWide = selectedCategory === "all" && idx === categories.length - 1 && categories.length % 3 === 2;
          return (
            <Reveal key={cat.key} delay={idx * 70} className={isWide ? "lg:col-span-2" : ""}>
              <TiltCard maxTilt={2.5} className="skills-bento-card h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                    <div className="flex items-center gap-3">
                      <span className="skills-icon-badge">
                        <Icon size={17} />
                      </span>
                      <div>
                        <h3 className="font-semibold text-base" style={{ color: "var(--text)" }}>
                          {cat.label}
                        </h3>
                        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                          {cat.note}
                        </p>
                      </div>
                    </div>
                    <span className="mono text-[11px] text-zinc-400">
                      {String(cat.items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {cat.items.map((skill, sIdx) => (
                      <span key={skill} className="skills-modern-chip mono">
                        <span className="skills-chip-index">{String(sIdx + 1).padStart(2, "0")}</span>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
