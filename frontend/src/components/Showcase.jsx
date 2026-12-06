import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";
import { SITE } from "../data/site.js";
import { useSite } from "../context/SiteContext.jsx";

const FALLBACK_IMAGES = ["/showcase-1.svg", "/showcase-2.svg", "/showcase-3.svg"];
const AUTO_INTERVAL_MS = 5500;

function resolveFrameSrc(frame, index) {
  const dbImg = typeof frame?.image === "string" ? frame.image.trim() : "";
  if (dbImg) return dbImg;
  const fallback = typeof frame?.fallback === "string" ? frame.fallback.trim() : "";
  return fallback || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

export default function Showcase() {
  const { site } = useSite();
  const frames =
    Array.isArray(site?.showcase) && site.showcase.length > 0
      ? site.showcase
      : SITE.showcase || [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState({});
  const [progress, setProgress] = useState(0);

  const safeIndex = frames.length > 0 ? activeIndex % frames.length : 0;
  const activeFrame = frames[safeIndex];

  useEffect(() => {
    if (activeIndex >= frames.length && frames.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, frames.length]);

  useEffect(() => {
    if (frames.length <= 1 || paused || lightboxOpen) {
      setProgress(0);
      return undefined;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let start = performance.now();
    let rafId = null;

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / AUTO_INTERVAL_MS) * 100);
      setProgress(pct);
      if (elapsed >= AUTO_INTERVAL_MS) {
        start = now;
        setActiveIndex((prev) => (prev + 1) % frames.length);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [frames.length, paused, lightboxOpen, safeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setActiveIndex((prev) => (prev + 1) % frames.length);
      if (e.key === "ArrowLeft") setActiveIndex((prev) => (prev - 1 + frames.length) % frames.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, frames.length]);

  if (!activeFrame) return null;

  const getDisplaySrc = (frame, idx) => {
    const primary = resolveFrameSrc(frame, idx);
    if (failedSrcs[primary]) {
      return frame.fallback || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
    }
    return primary;
  };

  const activeSrc = getDisplaySrc(activeFrame, safeIndex);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + frames.length) % frames.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % frames.length);

  return (
    <section
      id="showcase"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20"
      style={{ borderColor: "var(--border)" }}
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="section-label mono">
              <span className="tab-dot" style={{ background: "var(--accent)" }} /> 03 — visual showcase
            </div>
            <h2 className="font-bold text-2xl sm:text-3xl tracking-tight">A few frames.</h2>
            <p className="mt-2 max-w-xl text-sm" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
              A visual story of engineering ideas, architectures, and builds behind the screen.
            </p>
          </div>

          {frames.length > 1 && (
            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="showcase-ctrl-btn mono"
                aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
                title={paused ? "Resume auto-play" : "Pause auto-play"}
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
                <span>{paused ? "Paused" : "Auto"}</span>
              </button>
              <button
                type="button"
                onClick={goPrev}
                className="showcase-icon-btn"
                aria-label="Previous frame"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="showcase-icon-btn"
                aria-label="Next frame"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </Reveal>

      <Reveal delay={100}>
        <div
          className="grid lg:grid-cols-12 gap-6 items-stretch"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Main Blur-Morph Stage */}
          <div className="lg:col-span-8">
            <TiltCard maxTilt={2.2} className="showcase-stage h-full flex flex-col">
              <div className="project-window-bar">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-zinc-300" />
                    <span className="w-2 h-2 rounded-full bg-zinc-300" />
                    <span className="w-2 h-2 rounded-full bg-zinc-300" />
                  </div>
                  <span className="mono text-[11px] truncate" style={{ color: "var(--text)" }}>
                    {activeFrame.tag || `0${safeIndex + 1} // FRAME`}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {String(safeIndex + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="p-1 rounded hover:bg-zinc-200/70 transition"
                    style={{ color: "var(--text-muted)" }}
                    aria-label="Expand frame"
                    title="Expand frame"
                  >
                    <Maximize2 size={14} />
                  </button>
                </div>
              </div>

              <div
                className="showcase-viewport cursor-zoom-in"
                onClick={() => setLightboxOpen(true)}
              >
                <img
                  key={`${activeFrame.id || safeIndex}-${activeSrc}`}
                  src={activeSrc}
                  alt={activeFrame.title || "Portfolio showcase frame"}
                  className="showcase-stage-img"
                  onError={() =>
                    setFailedSrcs((prev) => ({ ...prev, [activeSrc]: true }))
                  }
                />
                <div className="showcase-vignette" aria-hidden="true" />
              </div>

              <div className="showcase-caption-bar">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-base sm:text-lg" style={{ color: "var(--text)" }}>
                      {activeFrame.title}
                    </h3>
                    <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
                      {activeFrame.caption}
                    </p>
                  </div>
                </div>
                <div className="showcase-progress-track" aria-hidden="true">
                  <div className="showcase-progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </TiltCard>
          </div>

          {/* Interactive Frame Selector Deck */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            {frames.map((frame, idx) => {
              const isActive = idx === safeIndex;
              const thumbSrc = getDisplaySrc(frame, idx);
              return (
                <button
                  key={frame.id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`showcase-deck-item text-left ${isActive ? "active" : ""}`}
                >
                  <div className="showcase-thumb-box">
                    <img
                      src={thumbSrc}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={() =>
                        setFailedSrcs((prev) => ({ ...prev, [thumbSrc]: true }))
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="mono text-[10px] tracking-wider block" style={{ color: "var(--text-muted)" }}>
                      {frame.tag || `FRAME // ${String(idx + 1).padStart(2, "0")}`}
                    </span>
                    <strong className="text-sm font-semibold block truncate mt-0.5" style={{ color: "var(--text)" }}>
                      {frame.title}
                    </strong>
                    <p className="text-xs line-clamp-2 mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {frame.caption}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Frosted Blur Lightbox */}
      {lightboxOpen && (
        <div
          className="showcase-lightbox-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={activeFrame.title || "Showcase frame"}
        >
          <div className="showcase-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-white/10">
              <div className="min-w-0">
                <span className="mono text-[11px] text-zinc-400 block">
                  {activeFrame.tag || `FRAME // ${String(safeIndex + 1).padStart(2, "0")}`}
                </span>
                <strong className="text-white text-base block truncate">{activeFrame.title}</strong>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {frames.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      className="p-2 rounded-lg border border-white/15 text-zinc-300 hover:text-white hover:bg-white/10"
                      aria-label="Previous frame"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="p-2 rounded-lg border border-white/15 text-zinc-300 hover:text-white hover:bg-white/10"
                      aria-label="Next frame"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="p-2 rounded-lg border border-white/15 text-zinc-300 hover:text-white hover:bg-white/10"
                  aria-label="Close lightbox"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl bg-black">
              <img
                src={activeSrc}
                alt={activeFrame.title || "Expanded frame"}
                className="w-full max-h-[72vh] object-contain mx-auto"
              />
            </div>
            {activeFrame.caption && (
              <p className="text-sm text-zinc-300 mt-3 leading-relaxed">{activeFrame.caption}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
