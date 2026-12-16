import React from "react";
import { useSite } from "../context/SiteContext.jsx";

export default function Footer() {
  const { site } = useSite();

  return (
    <footer
      className="relative z-10 max-w-6xl mx-auto px-6 py-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
      style={{ borderColor: "var(--border)" }}
    >
      <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
        © {new Date().getFullYear()} {site?.name || "Shubham"}. Built with React &amp; Node.js.
      </span>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <a className="mono legal-footer-link" href="/privacy-policy">
          Privacy Policy
        </a>
        <a className="mono legal-footer-link" href="/terms">
          Terms of Service
        </a>
        <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          designed &amp; coded with care
        </span>
      </div>
    </footer>
  );
}
