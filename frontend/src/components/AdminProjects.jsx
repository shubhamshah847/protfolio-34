import React, { useEffect, useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { SITE } from "../data/site.js";

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "");
const EMPTY_PROJECT = { id: "", name: "", title: "", description: "", tags: "", github: "#", live: "#", accent: "blue" };

export default function AdminProjects({ credentials }) {
  const [projects, setProjects] = useState(SITE.projects);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");

  const headers = { "Content-Type": "application/json", "x-admin-email": credentials.email, "x-admin-code": credentials.code };

  const loadProjects = async () => {
    const response = await fetch(`${API_URL}/api/projects`);
    const result = await response.json().catch(() => ({}));
    if (response.ok && Array.isArray(result.data) && result.data.length) setProjects(result.data);
  };

  useEffect(() => { loadProjects().catch(() => {}); }, []);

  const startEdit = (project) => {
    setForm({ ...project, tags: Array.isArray(project.tags) ? project.tags.join(", ") : "" });
    setEditing(true);
    setStatus("");
  };

  const resetForm = () => { setForm(EMPTY_PROJECT); setEditing(false); setStatus(""); };
  const updateField = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const saveProject = async (event) => {
    event.preventDefault();
    setStatus("Saving...");
    const payload = { ...form, tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean) };
    const response = await fetch(`${API_URL}/api/projects`, { method: "POST", headers, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) { setStatus(result.error || "Could not save project."); return; }
    await loadProjects();
    setStatus("Project saved");
    resetForm();
  };

  const deleteProject = async (project) => {
    if (!window.confirm(`Remove ${project.title}?`)) return;
    const response = await fetch(`${API_URL}/api/projects/${encodeURIComponent(project.id || project.name)}`, { method: "DELETE", headers });
    if (response.ok) { setProjects((current) => current.filter((item) => (item.id || item.name) !== (project.id || project.name))); setStatus("Project removed"); }
  };

  return (
    <section className="admin-projects">
      <div className="admin-section-heading">
        <div><p className="admin-eyebrow">Site content</p><h2>Projects</h2></div>
        {!editing && <button className="btn-primary" type="button" onClick={() => setEditing(true)}><Plus size={16} /> Add project</button>}
      </div>

      {editing && (
        <form className="project-editor" onSubmit={saveProject}>
          <div className="project-editor-heading"><strong>{form.id ? "Edit project" : "New project"}</strong><button className="icon-btn" type="button" onClick={resetForm} aria-label="Close editor"><X size={18} /></button></div>
          <div className="project-editor-grid">
            <label className="field-label">Project name<input className="field-input" required value={form.name} onChange={updateField("name")} /></label>
            <label className="field-label">Title<input className="field-input" required value={form.title} onChange={updateField("title")} /></label>
            <label className="field-label project-editor-wide">Description<textarea className="field-input" required rows={4} value={form.description} onChange={updateField("description")} /></label>
            <label className="field-label">Tags<input className="field-input" placeholder="React, Node.js, MongoDB" value={form.tags} onChange={updateField("tags")} /></label>
            <label className="field-label">Accent<input className="field-input" value={form.accent} onChange={updateField("accent")} /></label>
            <label className="field-label">GitHub URL<input className="field-input" value={form.github} onChange={updateField("github")} /></label>
            <label className="field-label">Live URL<input className="field-input" value={form.live} onChange={updateField("live")} /></label>
          </div>
          <div className="project-editor-actions"><span className="form-error">{status && status !== "Saving..." && status !== "Project saved" ? status : ""}</span><button className="btn-primary" type="submit"><Save size={16} /> {status === "Saving..." ? "Saving..." : "Save project"}</button></div>
        </form>
      )}

      <div className="admin-project-list">
        {projects.map((project) => <article className="admin-project-row" key={project.id || project.name}><div><strong>{project.title}</strong><p>{project.description}</p><span>{(project.tags || []).join(" · ")}</span></div><div className="admin-project-actions"><button className="icon-btn" type="button" onClick={() => startEdit(project)} aria-label={`Edit ${project.title}`}><Pencil size={16} /></button><button className="icon-btn danger" type="button" onClick={() => deleteProject(project)} aria-label={`Delete ${project.title}`}><Trash2 size={16} /></button></div></article>)}
      </div>
    </section>
  );
}
