import React, { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Eye, Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

const AUTO_SLIDE_DURATION = 3000; // 3 seconds per slide

export default function PhotoGallery() {
  const { gallery } = useSite();
  const [activePhoto, setActivePhoto] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef(0);
  const pointerIdRef = useRef(null);
  const containerRef = useRef(null);

  const photos = Array.isArray(gallery) && gallery.length > 0 ? gallery : [];

  const nextPhoto = useCallback(() => {
    if (!photos.length) return;
    setActivePhoto((current) => (current + 1) % photos.length);
  }, [photos.length]);

  const prevPhoto = useCallback(() => {
    if (!photos.length) return;
    setActivePhoto((current) => (current - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const showPhoto = (index) => {
    if (!photos.length) return;
    setActivePhoto((index + photos.length) % photos.length);
  };

  // Auto-advance every 3 seconds unless paused/dragging
  useEffect(() => {
    if (photos.length <= 1 || isPaused || isDragging) return;
    const timer = window.setInterval(() => {
      nextPhoto();
    }, AUTO_SLIDE_DURATION);

    return () => window.clearInterval(timer);
  }, [photos.length, isPaused, isDragging, nextPhoto]);

  // Pointer / Touch Hand Gesture Handlers
  const handlePointerDown = (e) => {
    // Only primary button / single touch
    if (e.button !== undefined && e.button !== 0) return;
    setIsDragging(true);
    dragStartX.current = e.clientX;
    pointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const delta = e.clientX - dragStartX.current;
    // Add light resistance
    setDragOffset(delta);
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      if (pointerIdRef.current !== null) {
        e.currentTarget.releasePointerCapture(pointerIdRef.current);
      }
    } catch (_) {}

    const delta = dragOffset;
    setDragOffset(0);

    // If dragged more than 40px, slide to next/prev
    if (delta < -40) {
      nextPhoto();
    } else if (delta > 40) {
      prevPhoto();
    }
  };

  const handlePointerCancel = () => {
    setIsDragging(false);
    setDragOffset(0);
  };

  if (!photos.length) return null;

  const currentSlot = photos[activePhoto] || photos[0];

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="mb-8">
          <div className="section-label mono flex items-center gap-2" style={{ color: "#ef4444" }}>
            <Camera size={14} /> 03 — visual showcase
          </div>
          <h2 className="font-bold text-2xl sm:text-3xl mt-1 tracking-tight">
            A few frames<span style={{ color: "#ef4444" }}>.</span>
          </h2>
          <p style={{ color: "var(--text-muted)", maxWidth: 540, marginTop: 4, fontSize: 14 }}>
            A visual diary of engineering ideas, AI architectures, and projects behind the screen.
          </p>
        </div>
      </Reveal>

      <Reveal delay={100}>
        {/* Modern Red & Black Cinematic Showcase */}
        <div
          ref={containerRef}
          className="modern-slider-container relative rounded-2xl overflow-hidden select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            if (isDragging) handlePointerCancel();
          }}
          style={{ cursor: isDragging ? "grabbing" : "grab", touchAction: "pan-y" }}
          aria-roledescription="carousel"
          aria-label="Image Demo Showcase"
        >
          {/* Cyberpunk Top Bar */}
          <div className="modern-slider-topbar flex items-center justify-between px-5 py-3 border-b border-red-500/20 bg-black/60 backdrop-blur-md z-20 relative">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <span className="mono text-xs tracking-wider text-red-400 font-semibold uppercase">
                {currentSlot.tag || `FRAME 0${activePhoto + 1}`}
              </span>
            </div>
            <div className="mono text-xs flex items-center gap-2 text-zinc-400">
              <span className="text-red-500 font-bold text-sm">0{activePhoto + 1}</span>
              <span className="text-zinc-600">/</span>
              <span>0{photos.length}</span>
            </div>
          </div>

          {/* Slider Viewport */}
          <div className="modern-slider-viewport overflow-hidden relative">
            <div
              className="modern-slider-track flex"
              style={{
                transform: `translateX(calc(-${activePhoto * 100}% + ${dragOffset}px))`,
                transition: isDragging ? "none" : "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              {photos.map((slot, index) => {
                const isActive = activePhoto === index;
                return (
                  <div
                    key={slot.id || index}
                    className="modern-slider-slide min-w-full relative aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/10] bg-black overflow-hidden"
                  >
                    {slot.src ? (
                      <div className="w-full h-full relative group">
                        <img
                          src={slot.src}
                          alt={slot.alt || slot.title}
                          className={`w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 ${
                            isActive ? "scale-100 brightness-[0.96]" : "scale-105 brightness-75"
                          }`}
                          loading="eager"
                          draggable={false}
                        />

                        {/* Red & Black Duotone & Cyber Vignette Gradient */}
                        <div className="modern-slider-vignette pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                        <div className="modern-slider-red-glow pointer-events-none absolute inset-0 bg-gradient-to-tr from-red-950/40 via-transparent to-red-900/20 mix-blend-color-dodge" />
                        <div className="modern-slider-scanline pointer-events-none absolute inset-0" />

                        {/* Slide Caption Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                          <div className="max-w-xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-950/80 border border-red-500/40 text-red-300 text-xs font-mono mb-2 shadow-[0_0_15px_rgba(239,68,68,0.25)]">
                              <Eye size={13} className="text-red-400" />
                              <span>{slot.tag || `FRAME 0${index + 1}`}</span>
                            </div>
                            <h3 className="text-white text-xl sm:text-2xl font-bold tracking-tight drop-shadow-md">
                              {slot.title}
                            </h3>
                            {slot.caption && (
                              <p className="text-zinc-300 text-xs sm:text-sm mt-1 max-w-xl line-clamp-2 font-mono">
                                {slot.caption}
                              </p>
                            )}
                          </div>

                          {/* Floating Capsule Selectors on the Slide */}
                          <div className="flex items-center gap-2 shrink-0" role="tablist" aria-label="Slide Selection">
                            {photos.map((item, dotIdx) => {
                              const isSelected = activePhoto === dotIdx;
                              return (
                                <button
                                  key={item.id || dotIdx}
                                  type="button"
                                  role="tab"
                                  aria-selected={isSelected}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    showPhoto(dotIdx);
                                  }}
                                  className={`modern-capsule-btn mono text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg backdrop-blur-md transition-all duration-300 ${
                                    isSelected
                                      ? "bg-red-950/90 text-red-200 border border-red-500/70 shadow-[0_0_16px_rgba(239,68,68,0.35)] font-semibold"
                                      : "bg-black/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80 hover:border-zinc-700"
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                      isSelected ? "bg-red-400 shadow-[0_0_6px_#f87171]" : "bg-zinc-600"
                                    }`}
                                  />
                                  <span>0{dotIdx + 1}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-zinc-950 text-center relative border border-red-900/30">
                        <div className="photo-scan" />
                        <Sparkles size={28} className="text-red-500 mb-3" />
                        <span className="mono text-xs text-red-400 uppercase tracking-wider">{slot.caption || "Frame"}</span>
                        <h3 className="text-white font-bold text-xl mt-1">{slot.title}</h3>
                        <small className="mono text-xs text-zinc-500 mt-2">Add photo via admin dashboard</small>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
