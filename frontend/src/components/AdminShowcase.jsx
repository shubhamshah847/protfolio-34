import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Crop, ImagePlus, Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import ImageCropModal from "./ImageCropModal.jsx";
import { SITE } from "../data/site.js";
import { useSite } from "../context/SiteContext.jsx";

const FALLBACK_IMAGES = ["/showcase-1.svg", "/showcase-2.svg", "/showcase-3.svg"];

function normalizeFrames(raw) {
  const source = Array.isArray(raw) && raw.length > 0 ? raw : SITE.showcase || [];
  return source.map((item, idx) => ({
    id: item.id || `frame-${idx + 1}`,
    tag: item.tag || `0${idx + 1} // FRAME`,
    title: item.title || "Untitled Frame",
    caption: item.caption || "",
    image: item.image || "",
    fallback: item.fallback || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
  }));
}

export default function AdminShowcase({ credentials, onNotify }) {
  const { site, updateSiteProfile } = useSite();
  const [frames, setFrames] = useState(() => normalizeFrames(site?.showcase));
  const [saving, setSaving] = useState(false);
  const [cropIndex, setCropIndex] = useState(null);
  const [confirmDeleteIndex, setConfirmDeleteIndex] = useState(null);

  useEffect(() => {
    setFrames(normalizeFrames(site?.showcase));
  }, [site?.showcase]);

  const updateFrame = (index, patch) => {
    setFrames((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };

  const moveFrame = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= frames.length) return;
    setFrames((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const addFrame = () => {
    const nextNum = frames.length + 1;
    setFrames((prev) => [
      ...prev,
      {
        id: `frame-${Date.now()}`,
        tag: `${String(nextNum).padStart(2, "0")} // FRAME`,
        title: "New Showcase Frame",
        caption: "Describe the build, architecture, or story behind this image.",
        image: "",
        fallback: FALLBACK_IMAGES[(nextNum - 1) % FALLBACK_IMAGES.length],
      },
    ]);
  };

  const deleteFrame = (index) => {
    setConfirmDeleteIndex(null);
    setFrames((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    const cleaned = frames.map((f, idx) => ({
      id: f.id || `frame-${idx + 1}`,
      tag: f.tag.trim() || `${String(idx + 1).padStart(2, "0")} // FRAME`,
      title: f.title.trim() || "Untitled Frame",
      caption: f.caption.trim(),
      image: f.image.trim(),
      fallback: f.fallback || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
    }));

    const res = await updateSiteProfile({ showcase: cleaned }, credentials);
    setSaving(false);

    if (res.ok) {
      onNotify?.("Visual showcase saved — live on website.", "success");
    } else {
      onNotify?.(res.error || "Could not save showcase.", "error");
    }
  };

  return (
    <section className="admin-panel-section admin-card-animate">
      <div className="admin-section-heading flex-wrap">
        <div>
          <p className="admin-eyebrow">Visual Showcase</p>
          <h2>Frames ({frames.length})</h2>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Upload or link custom images (stored in MongoDB). Empty frames automatically fall back to local public visuals.
          </p>
        </div>

        <button className="btn-ghost !py-2 !px-3.5 !text-xs" type="button" onClick={addFrame}>
          <Plus size={14} /> Add Frame
        </button>
      </div>

      <form className="mt-5 space-y-4" onSubmit={handleSaveAll}>
        {frames.map((frame, index) => {
          const previewSrc = (frame.image && frame.image.trim()) || frame.fallback || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
          const hasCustomImage = Boolean(frame.image && frame.image.trim());
          const isConfirming = confirmDeleteIndex === index;

          return (
            <article key={frame.id || index} className="project-editor !mt-0">
              <div className="flex flex-col md:flex-row gap-5">
                {/* Image Preview & Upload Controls */}
                <div className="w-full md:w-64 shrink-0">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden border bg-zinc-950" style={{ borderColor: "var(--border)" }}>
                    <img src={previewSrc} alt={frame.title} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 mono text-[10px] px-2 py-0.5 rounded-full bg-black/75 text-white backdrop-blur-sm">
                      {hasCustomImage ? "DB Image" : "Public Fallback"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setCropIndex(index)}
                      className="btn-ghost !py-1.5 !px-3 !text-xs flex-1 justify-center"
                    >
                      {hasCustomImage ? <Crop size={13} /> : <ImagePlus size={13} />}
                      {hasCustomImage ? "Crop / Replace" : "Upload Image"}
                    </button>
                    {hasCustomImage && (
                      <button
                        type="button"
                        onClick={() => updateFrame(index, { image: "" })}
                        className="p-2 rounded-lg border text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                        style={{ borderColor: "var(--border)" }}
                        title="Reset to public fallback image"
                        aria-label="Reset to fallback image"
                      >
                        <RotateCcw size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Frame Fields */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b" style={{ borderColor: "var(--border)" }}>
                    <span className="mono text-xs font-semibold" style={{ color: "var(--text)" }}>
                      Frame {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveFrame(index, -1)}
                        disabled={index === 0}
                        className="p-1.5 rounded hover:bg-zinc-100 disabled:opacity-35"
                        title="Move up"
                        aria-label="Move frame up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFrame(index, 1)}
                        disabled={index === frames.length - 1}
                        className="p-1.5 rounded hover:bg-zinc-100 disabled:opacity-35"
                        title="Move down"
                        aria-label="Move frame down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      {frames.length > 1 && (
                        isConfirming ? (
                          <div className="flex items-center gap-1 ml-1">
                            <button
                              type="button"
                              onClick={() => deleteFrame(index)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                            >
                              <Check size={12} /> Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteIndex(null)}
                              className="p-1 rounded text-zinc-500 hover:bg-zinc-100"
                              aria-label="Cancel remove"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteIndex(index)}
                            className="p-1.5 rounded text-zinc-400 hover:text-red-600 hover:bg-red-50 ml-1"
                            title="Delete frame"
                            aria-label="Delete frame"
                          >
                            <Trash2 size={14} />
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="field-label">
                      Label / Tag
                      <input
                        className="field-input mt-1 mono !text-xs"
                        value={frame.tag}
                        onChange={(e) => updateFrame(index, { tag: e.target.value })}
                        placeholder="01 // ARCHITECTURE"
                      />
                    </label>
                    <label className="field-label">
                      Title
                      <input
                        className="field-input mt-1"
                        required
                        value={frame.title}
                        onChange={(e) => updateFrame(index, { title: e.target.value })}
                        placeholder="Full-Stack System Design"
                      />
                    </label>
                    <label className="field-label sm:col-span-2">
                      Image URL (optional — or use Upload Image)
                      <input
                        className="field-input mt-1 mono !text-xs"
                        value={frame.image}
                        onChange={(e) => updateFrame(index, { image: e.target.value })}
                        placeholder={`Leave blank to use ${frame.fallback}`}
                      />
                    </label>
                    <label className="field-label sm:col-span-2">
                      Caption
                      <textarea
                        className="field-input mt-1"
                        rows={2}
                        value={frame.caption}
                        onChange={(e) => updateFrame(index, { caption: e.target.value })}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        <div className="flex justify-end pt-2">
          <button className="btn-primary" type="submit" disabled={saving}>
            <Save size={15} /> {saving ? "Saving Showcase..." : "Save Showcase Changes"}
          </button>
        </div>
      </form>

      <ImageCropModal
        isOpen={cropIndex !== null}
        onClose={() => setCropIndex(null)}
        onSave={(dataUrl) => {
          if (cropIndex !== null) updateFrame(cropIndex, { image: dataUrl });
        }}
        initialImage={cropIndex !== null ? frames[cropIndex]?.image || "" : ""}
        title="Crop & Edit Showcase Frame"
        initialAspect="16:9"
      />
    </section>
  );
}
