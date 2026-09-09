import React, { useState } from "react";
import { Check, Crop, ExternalLink, Github, ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useSite } from "../context/SiteContext.jsx";
import ImageCropModal from "./ImageCropModal.jsx";

const EMPTY_PROJECT = {
  id: "",
  name: "",
  title: "",
  description: "",
  tags: "",
  github: "#",
  live: "#",
  accent: "teal",
  image: "",
};

const ACCENT_OPTIONS = [
  { label: "Coral", value: "coral", color: "#ff8a65" },
  { label: "Teal", value: "teal", color: "#6ec6ca" },
  { label: "Gold", value: "gold", color: "#ffd166" },
  { label: "Mint", value: "mint", color: "#8bd3a0" },
  { label: "Blue", value: "blue", color: "#2563eb" },
  { label: "Purple", value: "purple", color: "#8b5cf6" },
  { label: "Red", value: "red", color: "#ef4444" },
];

export default function AdminProjects({ credentials }) {
  const { projects, saveProject: contextSaveProject, deleteProject: contextDeleteProject } = useSite();
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  const [showCropModal, setShowCropModal] = useState(false);

  const startEdit = (project) => {
    setForm({
      ...EMPTY_PROJECT,
      ...project,
      id: project.id || project.name || "",
      tags: Array.isArray(project.tags) ? project.tags.join(", ") : project.tags || "",
      image: project.image || "",
    });
    setEditing(true);
    setStatus("");
  };

  const startNew = () => {
    setForm(EMPTY_PROJECT);
    setEditing(true);
    setStatus("");
  };

  const resetForm = () => {
    setForm(EMPTY_PROJECT);
    setEditing(false);
    setStatus("");
  };

  const updateField = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleCroppedImage = (dataUrl) => {
    setForm((prev) => ({ ...prev, image: dataUrl }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setStatus("Saving...");

    const tagsArray = typeof form.tags === "string"
      ? form.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : form.tags;

    const payload = {
      ...form,
      id: form.id || form.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      tags: tagsArray,
      image: form.image || "",
    };

    const res = await contextSaveProject(payload, credentials);
    if (!res.ok) {
      setStatus(res.error || "Could not save project.");
      return;
    }

    setStatus("Project saved! Live on website.");
    setTimeout(() => {
      resetForm();
    }, 1200);
  };

  const handleDelete = async (project) => {
    const id = project.id || project.name;
    if (!window.confirm(`Remove "${project.title}" from your portfolio?`)) return;

    setStatus("Removing...");
    const res = await contextDeleteProject(id, credentials);
    if (!res.ok) {
      setStatus(res.error || "Could not delete project.");
      return;
    }
    setStatus("Project removed from website.");
    setTimeout(() => setStatus(""), 2000);
  };

  return (
    <section className="admin-projects">
      <div className="admin-section-heading flex-wrap">
        <div>
          <p className="admin-eyebrow">Projects Showcase</p>
          <h2>Manage Projects ({projects.length})</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)", marginTop: 4 }}>
            Edits, additions, and removals immediately reflect on your live website.
          </p>
        </div>
        {!editing && (
          <button className="btn-primary" type="button" onClick={startNew}>
            <Plus size={16} /> Add project
          </button>
        )}
      </div>

      {status && (
        <div
          className={`p-3 my-4 rounded text-sm mono flex items-center gap-2 ${
            status.includes("Could not") || status.includes("error")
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
            <strong>{form.id ? `Edit "${form.title || form.name}"` : "Add New Project"}</strong>
            <button className="icon-btn" type="button" onClick={resetForm} aria-label="Close form">
              <X size={18} />
            </button>
          </div>

          <div className="project-editor-grid">
            <div className="project-editor-wide">
              <label className="field-label mb-2 block">Project Preview Image / Screenshot</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {form.image ? (
                  <div className="relative group rounded-lg overflow-hidden border border-gray-700 w-48 h-28 bg-black flex items-center justify-center shrink-0">
                    <img src={form.image} alt="Project banner preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setShowCropModal(true)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 text-white text-xs font-semibold transition-opacity"
                    >
                      <Crop size={16} /> Crop / Re-edit
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => setShowCropModal(true)}
                    className="w-48 h-28 rounded-lg border-2 border-dashed border-gray-700 hover:border-blue-500 cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors p-3 text-center shrink-0"
                  >
                    <ImagePlus size={22} className="mb-1 text-blue-400" />
                    <span className="text-xs">Add Project Image</span>
                  </div>
                )}
                <div>
                  <button
                    type="button"
                    className="btn-ghost text-xs py-2 px-3 flex items-center gap-2"
                    onClick={() => setShowCropModal(true)}
                  >
                    <Crop size={14} /> {form.image ? "Crop & Adjust Image" : "Upload & Crop Banner"}
                  </button>
                  <p className="text-xs text-gray-400 mt-2">
                    Upload a screenshot or cover. Supports interactive 16:9 crop, rotation, brightness, contrast, and filters.
                  </p>
                  {form.image && (
                    <button
                      type="button"
                      className="text-xs text-red-400 hover:underline mt-1 inline-block"
                      onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
                    >
                      Remove image
                    </button>
                  )}
                </div>
              </div>
            </div>

            <label className="field-label">
              Internal Name (slug / identifier)
              <input
                className="field-input"
                required
                placeholder="e.g. student-hub"
                value={form.name}
                onChange={updateField("name")}
              />
            </label>

            <label className="field-label">
              Project Title (Display title)
              <input
                className="field-input"
                required
                placeholder="e.g. Student Management System"
                value={form.title}
                onChange={updateField("title")}
              />
            </label>

            <label className="field-label project-editor-wide">
              Description
              <textarea
                className="field-input"
                required
                rows={3}
                placeholder="What does this project do, what problem does it solve, and how was it built?"
                value={form.description}
                onChange={updateField("description")}
              />
            </label>

            <label className="field-label project-editor-wide">
              Tags (comma separated)
              <input
                className="field-input"
                placeholder="React, Node.js, Express, MongoDB"
                value={form.tags}
                onChange={updateField("tags")}
              />
            </label>

            <label className="field-label">
              Accent Color
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, accent: opt.value })}
                    className={`px-3 py-1.5 rounded-full text-xs mono flex items-center gap-1.5 border transition ${
                      form.accent === opt.value
                        ? "border-blue-600 font-bold bg-blue-50 text-blue-900"
                        : "border-gray-700 text-gray-300 hover:border-gray-500"
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ background: opt.color }} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 project-editor-wide">
              <label className="field-label">
                GitHub Repository URL
                <input
                  className="field-input"
                  placeholder="https://github.com/shubhamshah847/..."
                  value={form.github}
                  onChange={updateField("github")}
                />
              </label>

              <label className="field-label">
                Live Demo / Website URL
                <input
                  className="field-input"
                  placeholder="https://..."
                  value={form.live}
                  onChange={updateField("live")}
                />
              </label>
            </div>
          </div>

          <div className="project-editor-actions pt-4 border-t mt-5 flex justify-end gap-3">
            <button className="btn-ghost" type="button" onClick={resetForm}>
              Cancel
            </button>
            <button className="btn-primary" type="submit" disabled={status === "Saving..."}>
              <Save size={16} /> {status === "Saving..." ? "Saving to website..." : "Save Project"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-project-list mt-6 grid gap-4">
        {projects.map((project) => {
          const tagsList = Array.isArray(project.tags)
            ? project.tags
            : typeof project.tags === "string"
            ? project.tags.split(",").map((t) => t.trim()).filter(Boolean)
            : [];

          return (
            <article className="admin-project-row flex items-center justify-between p-4 rounded-xl border" key={project.id || project.name}>
              <div className="flex items-start gap-4 flex-1 pr-4 min-w-0">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-20 h-14 rounded-lg object-cover border border-gray-700 shrink-0"
                  />
                ) : (
                  <div
                    className="w-20 h-14 rounded-lg flex items-center justify-center shrink-0 border border-gray-800"
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                    }}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{
                        background:
                          ACCENT_OPTIONS.find((o) => o.value === project.accent)?.color || "var(--accent)",
                      }}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <strong className="text-white truncate">{project.title}</strong>
                    {project.accent && (
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          background:
                            ACCENT_OPTIONS.find((o) => o.value === project.accent)?.color || "var(--accent)",
                        }}
                        title={`Accent: ${project.accent}`}
                      />
                    )}
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2 mt-0.5">{project.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tagsList.map((tag) => (
                      <span key={tag} className="tag-pill text-[11px]">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-4 mt-2 mono text-xs" style={{ color: "var(--text-muted)" }}>
                    {project.github && project.github !== "#" && (
                      <a href={project.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
                        <Github size={12} /> repo
                      </a>
                    )}
                    {project.live && project.live !== "#" && (
                      <a href={project.live} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline">
                        <ExternalLink size={12} /> demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="admin-project-actions flex items-center gap-2">
                <button
                  className="icon-btn p-2 rounded hover:bg-gray-800"
                  type="button"
                  onClick={() => startEdit(project)}
                  aria-label={`Edit ${project.title}`}
                  title="Edit Project"
                >
                  <Pencil size={18} />
                </button>
                <button
                  className="icon-btn danger p-2 rounded hover:bg-red-900/30"
                  type="button"
                  onClick={() => handleDelete(project)}
                  aria-label={`Delete ${project.title}`}
                  title="Delete Project"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ImageCropModal
        isOpen={showCropModal}
        onClose={() => setShowCropModal(false)}
        onSave={handleCroppedImage}
        initialImage={form.image}
        title="Crop & Edit Project Image"
        initialAspect="16:9"
      />
    </section>
  );
}
