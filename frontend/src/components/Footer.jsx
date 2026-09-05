import React from "react";
import { SITE } from "../data/site.js";

export default function Footer() {
  return (
    <footer
      className="relative z-10 max-w-6xl mx-auto px-6 py-8 border-t flex flex-col sm:flex-row items-center justify-between gap-3"
      style={{ borderColor: "var(--border)" }}
    >
      <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
        © {new Date().getFullYear()} {SITE.name}. Built with React.
      </span>
      <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
        designed &amp; coded with care
      </span>
    </footer>
  );
}
