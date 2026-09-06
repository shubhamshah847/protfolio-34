import React from "react";
import { ArrowUpRight, Circle, GraduationCap, MapPin } from "lucide-react";
import { SITE } from "../data/site.js";
import Reveal from "./Reveal.jsx";
import TypedHeadline from "./TypedHeadline.jsx";

export default function Hero({ onNavigate }) {
  return (
    <header className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-24 grid md:grid-cols-2 gap-14 items-center">
      <div>
        <div className="section-label mono">
          <Circle size={8} fill="var(--accent-green)" color="var(--accent-green)" />
          open to internships &amp; opportunities
        </div>
        <h1 className="font-bold" style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", lineHeight: 1.15 }}>
          <TypedHeadline />
        </h1>
        <p className="mt-3" style={{ fontSize: "1.05rem", color: "var(--accent-blue)", fontWeight: 600 }}>
          {SITE.role}
        </p>
        <p className="mt-5 max-w-md" style={{ color: "var(--text-muted)", fontSize: "16px", lineHeight: 1.7 }}>
          {SITE.tagline}
        </p>
        <div className="flex flex-wrap gap-3 mt-8">
          <button className="btn-primary" onClick={() => onNavigate("projects")}>
            View Projects <ArrowUpRight size={16} />
          </button>
          <a className="btn-ghost" href={SITE.resumeUrl} download="Shubham-Shah-Resume.html">
            Download Résumé
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-8 mono" style={{ color: "var(--text-muted)", fontSize: "13px" }}>
          <span className="flex items-center gap-2">
            <MapPin size={14} /> {SITE.location}
          </span>
          <span className="flex items-center gap-2">
            <GraduationCap size={14} /> BMSIT&amp;M
          </span>
        </div>
      </div>

      <Reveal delay={150}>
        <div className="editor-window">
          <div className="editor-titlebar">
            <span className="dot-sm" style={{ background: "#e8746a" }} />
            <span className="dot-sm" style={{ background: "#e8c23d" }} />
            <span className="dot-sm" style={{ background: "#7fc98a" }} />
            <span className="mono ml-2" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              shubham.js
            </span>
          </div>
          <div className="p-6 mono" style={{ fontSize: "13.5px" }}>
            <span className="code-line">
              <span className="tok-com">// what I'm building towards</span>
            </span>
            <span className="code-line">
              <span className="tok-kw">const</span> <span className="tok-fn">shubham</span> = {"{"}
            </span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">role:</span> <span className="tok-str">"CS Student"</span>,
            </span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">stack:</span> [<span className="tok-str">"React"</span>,{" "}
              <span className="tok-str">"Node"</span>, <span className="tok-str">"MongoDB"</span>],
            </span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">exploring:</span> <span className="tok-str">"Generative AI"</span>,
            </span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">hackathons:</span> <span className="tok-fn">true</span>,
            </span>
            <span className="code-line">{"}"};</span>
            <span className="code-line" style={{ marginTop: 10 }}>
              <span className="tok-kw">export default</span> <span className="tok-fn">shubham</span>;
            </span>
          </div>
        </div>
      </Reveal>
    </header>
  );
}
