import React, { useState } from "react";
import { Camera, Crop, ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useSite } from "../context/SiteContext.jsx";
import ImageCropModal from "./ImageCropModal.jsx";

const EMPTY_PHOTO = {
  id: "",
  src: "",
  title: "",
  caption: "",
  alt: "",
  accent: "#ef4444",
};

export default function AdminGallery({ credentials }) {
  const { gallery, saveGalleryItem, deleteGalleryItem } = useSite();
  const [form, setForm] = useState(EMPTY_PHOTO);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  const [showCropModal, setShowCropModal] = useState(false);

  const startNew = () => {
    setForm({ ...EMPTY_PHOTO, id: `photo-${Date.now()}` });
    setEditing(true);
    setStatus("");
  };

  const startEdit = (item) => {
    setForm({ ...EMPTY_PHOTO, ...item });
    setEditing(true);
    setStatus("");
  };

  const resetForm = () => {
    setForm(EMPTY_PHOTO);
    setEditing(false);
    setStatus("");
  };

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCroppedImage = (dataUrl) => {
    setForm((prev) => ({ ...prev, src: dataUrl }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.src) {
      setStatus("Please upload or crop an image first.");
      return;
    }

    setStatus("Saving...");
    const payload = {
      ...form,
      id: form.id || `photo-${Date.now()}`,
      title: form.title || "Portfolio frame",
      caption: form.caption || "",
      alt: form.alt || form.title || "Portfolio frame",
    };

    const res = await saveGalleryItem(payload, credentials);
    if (!res.ok) {
      setStatus(res.error || "Could not save photo.");
      return;
    }

    setStatus("Photo saved! Live on website.");
    setTimeout(() => {
      resetForm();
    }, 1200);
  };

  const handleDelete = async (photo) => {
    if (!window.confirm(`Delete "${photo.title}" from your gallery?`)) return;
    setStatus("Removing...");
    const res = await deleteGalleryItem(photo.id, credentials);
    if (!res.ok) {
      setStatus(res.error || "Could not remove photo.");
      return;
    }
    setStatus("Photo removed from website.");
    setTimeout(() => setStatus(""), 2000);
  };

  return (
    <section className="admin-projects admin-gallery">
      <div className="admin-section-heading flex-wrap">
        <div>
          <p className="admin-eyebrow">Photo Gallery</p>
          <h2>Manage Gallery Frames ({gallery.length})</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)", marginTop: 4 }}>
            Add, crop, and edit photos. Edits immediately reflect in the live gallery on your website.
          </p>
        </div>
        {!editing && (
          <button className="btn-primary" type="button" onClick={startNew}>
            <ImagePlus size={16} /> Add Photo Frame
          </button>
        )}
      </div>

      {status && (
        <div
          className={`p-3 my-4 rounded text-sm mono flex items-center gap-2 ${
            status.includes("Could not") || status.includes("Error") || status.includes("Please")
              ? "bg-red-50 text-red-700 border border-red-200"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          {status}
        </div>
      )}

      {editing && (
        <form className="project-editor" onSubmit={handleSave}>
          <div className="project-editor-heading">
            <strong>{form.id && gallery.some((g) => g.id === form.id) ? "Edit Gallery Frame" : "New Gallery Frame"}</strong>
            <button className="icon-btn" type="button" onClick={resetForm} aria-label="Close editor">
              <X size={18} />
            </button>
          </div>

          <div className="project-editor-grid">
            <div className="project-editor-wide">
              <label className="field-label mb-2 block">Frame Image</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {form.src ? (
                  <div className="relative group rounded-lg overflow-hidden border border-gray-700 w-48 h-32 bg-black flex items-center justify-center">
                    <img src={form.src} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setShowCropModal(true)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 text-white text-xs font-semibold transition-opacity"
                    >
                      <Crop size={16} /> Crop / Edit
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => setShowCropModal(true)}
                    className="w-48 h-32 rounded-lg border-2 border-dashed border-gray-700 hover:border-red-500 cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors p-3 text-center"
                  >
                    <ImagePlus size={24} className="mb-1" />
                    <span className="text-xs">Upload & Crop Image</span>
                  </div>
                )}
                <div>
                  <button
                    type="button"
                    className="btn-ghost text-xs py-2 px-3 flex items-center gap-2"
                    onClick={() => setShowCropModal(true)}
                  >
                    <Crop size={14} /> {form.src ? "Re-crop / Adjust Image" : "Choose & Crop Image"}
                  </button>
                  <p className="text-xs text-gray-400 mt-2">
                    Features: aspect ratio crop, pan/zoom, 90° rotation, brightness, contrast & saturation.
                  </p>
                </div>
              </div>
            </div>

            <label className="field-label">
              Frame Title
              <input
                className="field-input"
                required
                value={form.title}
                onChange={updateField("title")}
                placeholder="e.g. backend mode"
              />
            </label>

            <label className="field-label">
              Caption / Subtitle
              <input
                className="field-input"
                value={form.caption}
                onChange={updateField("caption")}
                placeholder="e.g. hardworking by design"
              />
            </label>

            <label className="field-label project-editor-wide">
              Alt Text (SEO & Accessibility)
              <input
                className="field-input"
                value={form.alt}
                onChange={updateField("alt")}
                placeholder="Brief description for screen readers"
              />
            </label>
          </div>

          <div className="project-editor-actions mt-6 flex justify-between items-center">
            <button type="button" className="btn-ghost" onClick={resetForm}>
              Cancel
            </button>
            <button className="btn-primary" type="submit">
              <Save size={16} /> {status === "Saving..." ? "Saving..." : "Save Frame to Gallery"}
            </button>
          </div>
        </form>
      )}

      {/* Gallery Frames List */}
      <div className="admin-project-list mt-6 grid gap-4">
        {gallery.map((photo) => (
          <article className="admin-project-row flex items-center justify-between p-4 rounded-xl border" key={photo.id}>
            <div className="flex items-center gap-4 min-w-0">
              {photo.src ? (
                <img
                  src={photo.src}
                  alt={photo.alt || photo.title}
                  className="w-20 h-14 rounded-lg object-cover border border-gray-700 shrink-0"
                />
              ) : (
                <div className="w-20 h-14 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0 text-gray-500">
                  <Camera size={20} />
                </div>
              )}
              <div className="min-w-0">
                <h4 className="font-semibold text-white truncate">{photo.title}</h4>
                <p className="text-xs text-gray-400 truncate">{photo.caption || "No caption provided."}</p>
                <span className="inline-block mt-1 text-[11px] mono text-red-400">
                  {photo.src ? "Active image" : "Placeholder"}
                </span>
              </div>
            </div>

            <div className="admin-project-actions flex items-center gap-2">
              <button
                className="icon-btn"
                type="button"
                onClick={() => startEdit(photo)}
                aria-label={`Edit ${photo.title}`}
                title="Edit Photo"
              >
                <Pencil size={16} />
              </button>
              <button
                className="icon-btn danger"
                type="button"
                onClick={() => handleDelete(photo)}
                aria-label={`Delete ${photo.title}`}
                title="Delete Photo"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Crop & Edit Modal */}
      <ImageCropModal
        isOpen={showCropModal}
        onClose={() => setShowCropModal(false)}
        onSave={handleCroppedImage}
        initialImage={form.src}
        title="Crop & Edit Gallery Photo"
        initialAspect="16:9"
      />
    </section>
  );
}
