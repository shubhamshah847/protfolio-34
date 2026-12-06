import React, { useMemo, useState } from "react";
import { Check, ExternalLink, Github, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import { useSite } from "../context/SiteContext.jsx";

const EMPTY_PROJECT = {
  id: "",
  name: "",
  title: "",
  description: "",
  tags: "",
  github: "",
  live: "",
  accent: "teal",
};

const ACCENT_OPTIONS = [
  { label: "Ink", value: "blue", color: "#09090b" },
  { label: "Slate", value: "teal", color: "#475569" },
  { label: "Coral", value: "coral", color: "#ff8a65" },
  { label: "Mint", value: "mint", color: "#16a34a" },
  { label: "Amber", value: "gold", color: "#d97706" },
  { label: "Violet", value: "purple", color: "#7c3aed" },
];

function slugify(value = "") {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  if (typeof tags === "string") return tags.split(",").map((t) => t.trim()).filter(Boolean);
  return [];
}

export default function AdminProjects({ credentials, onNotify }) {
  const { projects, saveProject: contextSaveProject, deleteProject: contextDeleteProject } = useSite();
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => {
      const haystack = `${p.title || ""} ${p.name || ""} ${p.description || ""} ${parseTags(p.tags).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, search]);

  const startEdit = (project) => {
    setForm({
      ...EMPTY_PROJECT,
      ...project,
      id: project.id || slugify(project.name || project.title),
      name: project.name || project.title || "",
      github: project.github && project.github !== "#" ? project.github : "",
      live: project.live && project.live !== "#" ? project.live : "",
      tags: parseTags(project.tags).join(", "),
    });
    setSlugTouched(true);
    setEditing(true);
    setError("");
    setConfirmDeleteId(null);
  };

  const startNew = () => {
    setForm(EMPTY_PROJECT);
    setSlugTouched(false);
    setEditing(true);
    setError("");
    setConfirmDeleteId(null);
  };

  const resetForm = () => {
    setForm(EMPTY_PROJECT);
    setSlugTouched(false);
    setEditing(false);
    setError("");
  };

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      name: slugTouched ? prev.name : slugify(title),
    }));
  };

  const handleSlugChange = (e) => {
    setSlugTouched(true);
    setForm((prev) => ({ ...prev, name: e.target.value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const tagsArray = parseTags(form.tags);
    const derivedSlug = slugify(form.id || form.name || form.title) || String(Date.now());
    const payload = {
      ...form,
      id: derivedSlug,
      name: (form.name || derivedSlug).trim(),
      github: form.github.trim() || "#",
      live: form.live.trim() || "#",
      tags: tagsArray,
    };

    const res = await contextSaveProject(payload, credentials);
    setSaving(false);

    if (!res.ok) {
      setError(res.error || "Could not save project.");
      onNotify?.(res.error || "Could not save project.", "error");
      return;
    }

    onNotify?.(`Saved "${payload.title}" — live on website.`, "success");
    resetForm();
  };

  const handleDelete = async (project) => {
    const id = project.id || slugify(project.name || project.title);
    const res = await contextDeleteProject(id, credentials);
    setConfirmDeleteId(null);

    if (!res.ok) {
      setError(res.error || "Could not delete project.");
      onNotify?.(res.error || "Could not delete project.", "error");
      return;
    }
    onNotify?.(`Removed "${project.title}".`, "success");
  };

  const previewTags = parseTags(form.tags);

  return (
    <section className="admin-panel-section">
      <div className="admin-section-heading flex-wrap">
        <div>
          <p className="admin-eyebrow">Showcase</p>
          <h2>Projects ({projects.length})</h2>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Add, edit, or reorder your featured work. Changes appear on your portfolio immediately.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {projects.length > 2 && !editing && (
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter projects..."
                className="field-input !pl-8 !py-2 !text-xs !w-48"
              />
            </div>
          )}
          {!editing && (
            <button className="btn-primary !py-2.5 !px-4" type="button" onClick={startNew}>
              <Plus size={15} /> New Project
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 mt-4 rounded-lg text-sm mono bg-red-50 text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {editing && (
        <form className="project-editor admin-card-animate" onSubmit={handleSave}>
          <div className="project-editor-heading">
            <div>
              <span className="mono text-[11px] uppercase tracking-wider text-zinc-400 block">
                {form.id ? "Editing Project" : "New Project"}
              </span>
              <strong className="text-lg">{form.title || "Untitled Project"}</strong>
            </div>
            <button className="icon-btn p-1.5 rounded-lg hover:bg-zinc-100" type="button" onClick={resetForm} aria-label="Close editor">
              <X size={18} />
            </button>
          </div>

          <div className="project-editor-grid">
            <label className="field-label">
              Project Title
              <input
                className="field-input"
                required
                placeholder="e.g. Student Management System"
                value={form.title}
                onChange={handleTitleChange}
              />
            </label>

            <label className="field-label">
              URL Slug (auto-generated)
              <input
                className="field-input mono !text-xs"
                required
                placeholder="student-management-system"
                value={form.name}
                onChange={handleSlugChange}
              />
            </label>

            <label className="field-label project-editor-wide">
              Description
              <textarea
                className="field-input"
                required
                rows={3}
                placeholder="What problem does it solve, and what did you build?"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <div className="project-editor-wide">
              <label className="field-label">
                Tech Stack Tags (comma separated)
                <input
                  className="field-input"
                  placeholder="React, Node.js, Express, MongoDB"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </label>
              {previewTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {previewTags.map((tag) => (
                    <span key={tag} className="tag-pill text-[11px]">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <label className="field-label">
              GitHub Repository URL
              <input
                className="field-input"
                placeholder="https://github.com/shubhamshah847/..."
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
              />
            </label>

            <label className="field-label">
              Live Demo URL
              <input
                className="field-input"
                placeholder="https://..."
                value={form.live}
                onChange={(e) => setForm({ ...form, live: e.target.value })}
              />
            </label>

            <div className="project-editor-wide">
              <span className="field-label">Card Accent Tone</span>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, accent: opt.value })}
                    className={`px-3 py-1.5 rounded-full text-xs mono flex items-center gap-1.5 border transition ${
                      form.accent === opt.value
                        ? "border-zinc-900 font-semibold bg-zinc-900 text-white"
                        : "border-zinc-200 text-zinc-600 hover:border-zinc-400 bg-white"
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: opt.color }} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end gap-3" style={{ borderColor: "var(--border)" }}>
            <button className="btn-ghost !py-2.5" type="button" onClick={resetForm}>
              Cancel
            </button>
            <button className="btn-primary !py-2.5" type="submit" disabled={saving}>
              <Save size={15} /> {saving ? "Saving..." : "Save Project"}
            </button>
          </div>
        </form>
      )}

      {filteredProjects.length === 0 ? (
        <div className="messages-state mt-6">
          <h2 className="text-base font-semibold">{search ? "No matching projects" : "No projects yet"}</h2>
          <p className="text-sm mt-1">
            {search ? "Try another keyword or clear your filter." : "Click New Project above to add your first build."}
          </p>
        </div>
      ) : (
        <div className="admin-project-list mt-6">
          {filteredProjects.map((project, index) => {
            const id = project.id || slugify(project.name || project.title);
            const tagsList = parseTags(project.tags);
            const hasGithub = project.github && project.github !== "#";
            const hasLive = project.live && project.live !== "#";
            const isConfirming = confirmDeleteId === id;

            return (
              <article className="admin-project-row p-4 sm:p-5 rounded-xl border transition hover:border-zinc-300" key={id || index}>
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border mono text-xs font-semibold"
                    style={{ borderColor: "var(--border)", background: "var(--bg-2)", color: "var(--text)" }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="truncate" style={{ color: "var(--text)" }}>
                        {project.title}
                      </strong>
                      <span className="mono text-[11px] text-zinc-400">/{project.name || id}</span>
                    </div>
                    <p className="text-xs line-clamp-2 mt-1" style={{ color: "var(--text-muted)" }}>
                      {project.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                      {tagsList.map((tag) => (
                        <span key={tag} className="tag-pill text-[11px]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="admin-project-actions flex items-center gap-1.5 shrink-0">
                  {hasGithub && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-btn p-2 rounded-lg hover:bg-zinc-100"
                      title="Open GitHub repository"
                      aria-label={`Open ${project.title} GitHub`}
                    >
                      <Github size={16} />
                    </a>
                  )}
                  {hasLive && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-btn p-2 rounded-lg hover:bg-zinc-100"
                      title="Open live site"
                      aria-label={`Open ${project.title} live demo`}
                    >
                      <ExternalLink size={16} />
                    </a>
                  )}
                  <button
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium hover:bg-zinc-100 transition"
                    style={{ borderColor: "var(--border)", color: "var(--text)" }}
                    type="button"
                    onClick={() => startEdit(project)}
                  >
                    <Pencil size={13} /> Edit
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition"
                      >
                        <Check size={13} /> Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
                        aria-label="Cancel delete"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      className="icon-btn danger p-2 rounded-lg hover:bg-red-50"
                      type="button"
                      onClick={() => setConfirmDeleteId(id)}
                      aria-label={`Delete ${project.title}`}
                      title="Delete Project"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
