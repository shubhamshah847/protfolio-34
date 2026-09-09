import React, { useEffect, useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function PhotoGallery() {
  const { gallery } = useSite();
  const [activePhoto, setActivePhoto] = useState(0);
  const touchStart = useRef(null);

  const photos = Array.isArray(gallery) && gallery.length > 0 ? gallery : [];

  useEffect(() => {
    if (photos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActivePhoto((current) => (current + 1) % photos.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [photos.length]);

  const showPhoto = (index) => {
    if (!photos.length) return;
    setActivePhoto((index + photos.length) % photos.length);
  };

  const handleTouchStart = (e) => {
    touchStart.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const distance = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > 40) {
      showPhoto(activePhoto + (distance < 0 ? 1 : -1));
    }
    touchStart.current = null;
  };

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <Camera size={14} /> 03 — gallery
        </div>
        <h2 className="font-bold text-2xl mb-3">A few frames</h2>
        <p style={{ color: "var(--text-muted)", maxWidth: 520 }}>
          A visual diary of ideas, projects, and the work behind the screen.
        </p>
      </Reveal>

      <Reveal delay={100}>
        <div
          className="photo-carousel mt-10"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="photo-viewport">
            <div className="photo-track" style={{ transform: `translateX(-${activePhoto * 100}%)` }}>
              {photos.map((slot, index) => (
                <div key={slot.id || index} className="photo-slide">
                  {slot.src ? (
                    <div className="photo-frame-wrapper">
                      <img
                        src={slot.src}
                        alt={slot.alt || slot.title}
                        className="photo-image"
                        loading="lazy"
                      />
                      <div className="photo-caption-bar">
                        <strong>{slot.title}</strong>
                        {slot.caption && <span>{slot.caption}</span>}
                      </div>
                    </div>
                  ) : (
                    <div className="photo-placeholder" style={{ "--photo-accent": slot.accent || "#ef4444" }}>
                      <div className="photo-scan" />
                      <div className="photo-placeholder-content">
                        <Sparkles size={22} />
                        <span className="mono">{slot.caption || "portfolio frame"}</span>
                        <strong>{slot.title}</strong>
                        <small>Add or edit photo from admin</small>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {photos.length > 1 && (
            <div className="photo-controls">
              <button
                type="button"
                className="photo-arrow"
                onClick={() => showPhoto(activePhoto - 1)}
                aria-label="Previous photo"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="photo-dots" aria-label="Photo slides">
                {photos.map((slot, index) => (
                  <button
                    key={slot.id || index}
                    type="button"
                    className={`photo-dot ${activePhoto === index ? "active" : ""}`}
                    onClick={() => showPhoto(index)}
                    aria-label={`Show ${slot.title || index + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="photo-arrow"
                onClick={() => showPhoto(activePhoto + 1)}
                aria-label="Next photo"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}
