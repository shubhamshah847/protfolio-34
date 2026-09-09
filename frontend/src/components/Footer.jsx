import React from "react";
import { Shield } from "lucide-react";
import { useSite } from "../context/SiteContext.jsx";

export default function Footer({ onOpenAdmin }) {
  const { site } = useSite();

  return (
    <footer
      className="relative z-10 max-w-6xl mx-auto px-6 py-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
      style={{ borderColor: "var(--border)" }}
    >
      <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
        © {new Date().getFullYear()} {site?.name || "Shubham"}. Built with React &amp; Node.js.
      </span>
      <div className="flex items-center gap-4">
        <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          designed &amp; coded with care
        </span>
        {onOpenAdmin ? (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="footer-access-btn mono inline-flex items-center gap-1.5"
            title="Open Admin Dashboard"
          >
            <Shield size={12} /> Admin
          </button>
        ) : (
          <a
            href="/admin"
            className="footer-access-btn mono inline-flex items-center gap-1.5"
            title="Open Admin Dashboard"
          >
            <Shield size={12} /> Admin
          </a>
        )}
      </div>
    </footer>
  );
}

