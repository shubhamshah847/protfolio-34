import React, { useEffect, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";

const PHOTO_SLOTS = [
  { label: "backend mode", title: "hardworking by design", accent: "#ef4444" },
  { label: "systems thinker", title: "quietly building unique things", accent: "#dc2626" },
  { label: "shipping mindset", title: "from idea to running code", accent: "#f87171" },
];

export default function PhotoGallery() {
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePhoto((current) => (current + 1) % PHOTO_SLOTS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const showPhoto = (index) => {
    setActivePhoto((index + PHOTO_SLOTS.length) % PHOTO_SLOTS.length);
  };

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

      <Reveal delay={100}>
        <div className="photo-carousel mt-10">
          <div className="photo-viewport">
            <div className="photo-track" style={{ transform: `translateX(-${activePhoto * 100}%)` }}>
              {PHOTO_SLOTS.map((slot) => (
                <div key={slot.label} className="photo-slide">
                  <div className="photo-placeholder" style={{ "--photo-accent": slot.accent }}>
                    <div className="photo-scan" />
                    <div className="photo-placeholder-content">
                      <Sparkles size={22} />
                      <span className="mono">{slot.label}</span>
                      <strong>{slot.title}</strong>
                      <small>photo upcoming</small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="photo-controls">
            <button type="button" className="photo-arrow" onClick={() => showPhoto(activePhoto - 1)} aria-label="Previous photo">
              <ChevronLeft size={18} />
            </button>
            <div className="photo-dots" aria-label="Photo slides">
              {PHOTO_SLOTS.map((slot, index) => (
                <button
                  key={slot.label}
                  type="button"
                  className={`photo-dot ${activePhoto === index ? "active" : ""}`}
                  onClick={() => showPhoto(index)}
                  aria-label={`Show ${slot.label}`}
                />
              ))}
            </div>
            <button type="button" className="photo-arrow" onClick={() => showPhoto(activePhoto + 1)} aria-label="Next photo">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
