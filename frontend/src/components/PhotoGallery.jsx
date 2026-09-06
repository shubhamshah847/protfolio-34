import React from "react";
import { Camera, Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";

const PHOTO_SLOTS = [
  { label: "backend mode", title: "hardworking by design", accent: "#ef4444" },
  { label: "systems thinker", title: "quietly building unique things", accent: "#dc2626" },
  { label: "shipping mindset", title: "from idea to running code", accent: "#f87171" },
];

export default function PhotoGallery() {
  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <Camera size={14} /> 03 — gallery
        </div>
        <h2 className="font-bold text-2xl mb-3">A few frames, soon</h2>
        <p style={{ color: "var(--text-muted)", maxWidth: 520 }}>
          Three spots ready for the next set of photos.
        </p>
      </Reveal>

      <div className="photo-grid mt-10">
        {PHOTO_SLOTS.map((slot, index) => (
          <Reveal key={slot.label} delay={index * 100}>
            <div className="photo-placeholder" style={{ "--photo-accent": slot.accent }}>
              <div className="photo-scan" />
              <div className="photo-placeholder-content">
                <Sparkles size={22} />
                <span className="mono">{slot.label}</span>
                <strong>{slot.title}</strong>
                <small>photo upcoming</small>
              </div>
              <span className="photo-index mono">0{index + 1}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
