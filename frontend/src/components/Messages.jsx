import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  Crop,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  ImagePlus,
  Mail,
  MessageCircle,
  RefreshCw,
  Save,
  Shield,
  Trash2,
  User,
  UserRound,
  Wrench,
} from "lucide-react";
import AdminProjects from "./AdminProjects.jsx";
import AdminGallery from "./AdminGallery.jsx";
import ImageCropModal from "./ImageCropModal.jsx";
import { API_URL, useSite } from "../context/SiteContext.jsx";

function formatDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function Messages({ onNavigateHome }) {
  const { site, updateSiteProfile, refreshData } = useSite();
  const [activeTab, setActiveTab] = useState("projects");
  const [showAvatarCrop, setShowAvatarCrop] = useState(false);
  const [credentials, setCredentials] = useState(() => {
    try {
      return JSON.parse(window.sessionStorage.getItem("portfolio_admin") || "null");
    } catch {
      return null;
    }
  });

  const [loginForm, setLoginForm] = useState({ email: "", code: "" });
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: site?.name || "",
    role: site?.role || "",
    status: site?.status || "open to internships & opportunities",
    location: site?.location || "",
    education: site?.education || "",
    tagline: site?.tagline || "",
    avatar: site?.avatar || "",
    heroNoteTitle: site?.heroNoteTitle || "Building useful things for the web.",
    heroNoteCopy: site?.heroNoteCopy || "",
  });


  // About Form State
  const [aboutForm, setAboutForm] = useState({
    bio1: Array.isArray(site?.about) ? site.about[0] || "" : site?.about || "",
    bio2: Array.isArray(site?.about) ? site.about[1] || "" : "",
    goal: site?.goal || "",
    learning: Array.isArray(site?.learning) ? site.learning.join(", ") : "",
    facts: Array.isArray(site?.facts) ? site.facts : [],
  });

  // Skills Form State
  const [skillsForm, setSkillsForm] = useState({
    languages: (site?.skills?.languages || []).join(", "),
    frontend: (site?.skills?.frontend || []).join(", "),
    backend: (site?.skills?.backend || []).join(", "),
    tools: (site?.skills?.tools || []).join(", "),
    exploring: (site?.skills?.exploring || []).join(", "),
  });

  // Sync state when site context changes
  useEffect(() => {
    if (site) {
      setProfileForm({
        name: site.name || "",
        role: site.role || "",
        status: site.status || "open to internships & opportunities",
        location: site.location || "",
        education: site.education || "",
        tagline: site.tagline || "",
        avatar: site.avatar || "",
        heroNoteTitle: site.heroNoteTitle || "Building useful things for the web.",
        heroNoteCopy: site.heroNoteCopy || "",
      });


      setAboutForm({
        bio1: Array.isArray(site.about) ? site.about[0] || "" : site.about || "",
        bio2: Array.isArray(site.about) ? site.about[1] || "" : "",
        goal: site.goal || "",
        learning: Array.isArray(site.learning) ? site.learning.join(", ") : "",
        facts: Array.isArray(site.facts) ? site.facts : [],
      });

      setSkillsForm({
        languages: (site.skills?.languages || []).join(", "),
        frontend: (site.skills?.frontend || []).join(", "),
        backend: (site.skills?.backend || []).join(", "),
        tools: (site.skills?.tools || []).join(", "),
        exploring: (site.skills?.exploring || []).join(", "),
      });
    }
  }, [site]);

  const authHeaders = credentials
    ? {
        "x-admin-email": credentials.email,
        "x-admin-code": credentials.code,
      }
    : {};

  const loadMessages = async () => {
    setStatus("loading");
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/message?limit=50`, { headers: authHeaders });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) {
        window.sessionStorage.removeItem("portfolio_admin");
        setCredentials(null);
        return;
      }
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not load messages.");
      setMessages(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || null);
      setStatus("ready");
    } catch (requestError) {
      setError(requestError.message || "Could not load messages.");
      setStatus("error");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    const nextCredentials = { email: loginForm.email.trim(), code: loginForm.code };
    try {
      const response = await fetch(`${API_URL}/api/message?limit=50`, {
        headers: { "x-admin-email": nextCredentials.email, "x-admin-code": nextCredentials.code },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Admin access denied. Check your credentials.");
      window.sessionStorage.setItem("portfolio_admin", JSON.stringify(nextCredentials));
      setCredentials(nextCredentials);
      setMessages(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || null);
      setStatus("ready");
    } catch (requestError) {
      setError(requestError.message || "Admin access denied.");
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem("portfolio_admin");
    setCredentials(null);
    setMessages([]);
    setStatus("idle");
  };

  const deleteMessage = async (messageId) => {
    if (!window.confirm("Delete this message permanently?")) return;

    try {
      const response = await fetch(`${API_URL}/api/message/${encodeURIComponent(messageId)}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not delete message.");
      setMessages((currentMessages) => currentMessages.filter((message) => message.id !== messageId));
      setPagination((currentPagination) =>
        currentPagination
          ? { ...currentPagination, total: Math.max(currentPagination.total - 1, 0) }
          : currentPagination
      );
    } catch (requestError) {
      setError(requestError.message || "Could not delete message.");
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaveStatus("Saving profile...");
    const res = await updateSiteProfile(profileForm, credentials);
    if (res.ok) {
      setSaveStatus("Profile saved! Live on website.");
      setTimeout(() => setSaveStatus(""), 2500);
    } else {
      setSaveStatus(res.error || "Error saving profile.");
    }
  };

  const saveAbout = async (e) => {
    e.preventDefault();
    setSaveStatus("Saving about & bio...");
    const learningArray = aboutForm.learning
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const aboutParagraphs = [aboutForm.bio1, aboutForm.bio2].map((s) => s.trim()).filter(Boolean);

    const res = await updateSiteProfile(
      {
        about: aboutParagraphs,
        goal: aboutForm.goal,
        learning: learningArray,
        facts: aboutForm.facts,
      },
      credentials
    );

    if (res.ok) {
      setSaveStatus("About section saved! Live on website.");
      setTimeout(() => setSaveStatus(""), 2500);
    } else {
      setSaveStatus(res.error || "Error saving about section.");
    }
  };

  const saveSkills = async (e) => {
    e.preventDefault();
    setSaveStatus("Saving skills...");
    const toArray = (str) =>
      str
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const skillsObject = {
      languages: toArray(skillsForm.languages),
      frontend: toArray(skillsForm.frontend),
      backend: toArray(skillsForm.backend),
      tools: toArray(skillsForm.tools),
      exploring: toArray(skillsForm.exploring),
    };

    const res = await updateSiteProfile({ skills: skillsObject }, credentials);
    if (res.ok) {
      setSaveStatus("Skills saved! Live on website.");
      setTimeout(() => setSaveStatus(""), 2500);
    } else {
      setSaveStatus(res.error || "Error saving skills.");
    }
  };

  useEffect(() => {
    if (credentials) loadMessages();
  }, [credentials]);

  // Lock session upon unmounting Messages component (leaving /admin)
  useEffect(() => {
    return () => {
      try {
        window.sessionStorage.removeItem("portfolio_admin");
      } catch (_) {}
    };
  }, []);

  const handleExitAdmin = () => {
    try {
      window.sessionStorage.removeItem("portfolio_admin");
    } catch (_) {}
    setCredentials(null);
    if (onNavigateHome) {
      onNavigateHome();
    } else {
      window.location.href = "/";
    }
  };

  if (!credentials) {
    return (
      <main className="messages-page admin-login-page">
        <div className="admin-login shadow-lg p-8 rounded-2xl border" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between mb-4">
            <button
              className="messages-back mono"
              type="button"
              onClick={handleExitAdmin}
            >
              <ArrowLeft size={16} /> Back to portfolio
            </button>
            <span className="mono text-xs flex items-center gap-1" style={{ color: "var(--accent)" }}>
              <Shield size={14} /> Admin
            </span>
          </div>
          <p className="admin-eyebrow">Control Center</p>
          <h1 className="mt-2 text-3xl font-bold">
            Sign In<span className="title-mark">.</span>
          </h1>
          <p className="admin-intro text-sm" style={{ color: "var(--text-muted)", margin: "8px 0 24px" }}>
            Enter your admin credentials to manage projects, bio, skills, and client messages.
          </p>
          <form className="admin-login-form" onSubmit={handleLogin}>
            <label className="field-label">Admin Email</label>
            <input
              className="field-input"
              type="email"
              required
              value={loginForm.email}
              onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
            />
            <label className="field-label">Secret Code</label>
            <input
              className="field-input"
              type="password"
              required
              value={loginForm.code}
              onChange={(event) => setLoginForm({ ...loginForm, code: event.target.value })}
            />
            {error && <span className="form-error text-red-600 text-sm mt-1">{error}</span>}
            <button className="btn-primary mt-4 w-full justify-center" type="submit">
              Sign In to Admin
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="messages-page pb-24">
      <div className="messages-shell">
        {/* Top bar */}
        <div className="admin-topbar flex-wrap gap-3 pb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-4">
            <button
              className="messages-back mono font-medium"
              type="button"
              onClick={handleExitAdmin}
            >
              <ArrowLeft size={16} /> View Live Website
            </button>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Connected
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="mono text-xs hidden sm:inline" style={{ color: "var(--text-muted)" }}>
              {credentials.email}
            </span>
            <button className="messages-refresh text-xs" type="button" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="messages-header mt-8 flex-wrap items-start justify-between gap-4">
          <div>
            <div className="section-label mono">
              <span className="tab-dot" style={{ background: "var(--accent-blue)" }} /> Admin Dashboard
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold">
              Portfolio Manager<span className="title-mark">.</span>
            </h1>
            <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
              Edit your projects, bio, skills, and view contact submissions. Changes apply live to your website.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="messages-refresh flex items-center gap-2"
              type="button"
              onClick={() => {
                refreshData();
                loadMessages();
              }}
              title="Refresh live data"
            >
              <RefreshCw size={15} className={status === "loading" ? "spin" : ""} /> Sync
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="btn-primary text-xs py-2 px-3 inline-flex items-center gap-1.5"
            >
              <ExternalLink size={14} /> Open Site
            </a>
          </div>
        </div>

        {/* Global Save Toast */}
        {saveStatus && (
          <div
            className={`p-3 my-4 rounded-lg text-sm mono flex items-center gap-2 transition ${
              saveStatus.includes("Error") || saveStatus.includes("Could not")
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            <Check size={16} /> {saveStatus}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="admin-nav-tabs mt-8 flex gap-2 border-b overflow-x-auto pb-1" style={{ borderColor: "var(--border)" }}>
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`tab-btn mono flex items-center gap-2 ${activeTab === "projects" ? "active font-bold" : ""}`}
            style={{ "--dot": "var(--accent)" }}
          >
            <FolderGit2 size={16} /> Projects
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("gallery")}
            className={`tab-btn mono flex items-center gap-2 ${activeTab === "gallery" ? "active font-bold" : ""}`}
            style={{ "--dot": "#ef4444" }}
          >
            <Camera size={16} /> Gallery
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`tab-btn mono flex items-center gap-2 ${activeTab === "profile" ? "active font-bold" : ""}`}
            style={{ "--dot": "var(--accent-blue)" }}
          >
            <User size={16} /> Profile &amp; Hero
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("about")}
            className={`tab-btn mono flex items-center gap-2 ${activeTab === "about" ? "active font-bold" : ""}`}
            style={{ "--dot": "var(--accent-pink)" }}
          >
            <GraduationCap size={16} /> About &amp; Bio
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("skills")}
            className={`tab-btn mono flex items-center gap-2 ${activeTab === "skills" ? "active font-bold" : ""}`}
            style={{ "--dot": "var(--accent-green)" }}
          >
            <Wrench size={16} /> Skills
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("messages")}
            className={`tab-btn mono flex items-center gap-2 ${activeTab === "messages" ? "active font-bold" : ""}`}
            style={{ "--dot": "var(--accent-warm)" }}
          >
            <Mail size={16} /> Messages ({messages.length})
          </button>
        </div>

        {/* TAB 1: PROJECTS */}
        {activeTab === "projects" && <AdminProjects credentials={credentials} />}

        {/* TAB 2: GALLERY */}
        {activeTab === "gallery" && <AdminGallery credentials={credentials} />}

        {/* TAB 2: PROFILE & HERO */}
        {activeTab === "profile" && (
          <section className="admin-projects">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Personal Information</p>
                <h2>Hero &amp; Profile Details</h2>
                <p className="text-sm" style={{ color: "var(--text-muted)", marginTop: 4 }}>
                  Customize headline text, role, location, and availability status.
                </p>
              </div>
            </div>

            <form className="project-editor shadow-sm mt-6" onSubmit={saveProfile}>
              <div className="project-editor-grid">
                <div className="project-editor-wide">
                  <label className="field-label mb-2 block">Profile Avatar / Headshot</label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {profileForm.avatar ? (
                      <div className="relative group rounded-full overflow-hidden border-2 border-blue-500 w-24 h-24 bg-black flex items-center justify-center shrink-0">
                        <img src={profileForm.avatar} alt="Avatar preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setShowAvatarCrop(true)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 text-white text-[11px] font-semibold transition-opacity"
                        >
                          <Crop size={14} /> Crop
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => setShowAvatarCrop(true)}
                        className="w-24 h-24 rounded-full border-2 border-dashed border-gray-700 hover:border-blue-500 cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-white transition-colors p-2 text-center shrink-0"
                      >
                        <ImagePlus size={20} className="mb-1 text-blue-400" />
                        <span className="text-[10px]">Add Photo</span>
                      </div>
                    )}
                    <div>
                      <button
                        type="button"
                        className="btn-ghost text-xs py-2 px-3 flex items-center gap-2"
                        onClick={() => setShowAvatarCrop(true)}
                      >
                        <Crop size={14} /> {profileForm.avatar ? "Re-crop / Adjust Avatar" : "Upload & Crop Avatar"}
                      </button>
                      <p className="text-xs text-gray-400 mt-1">
                        Interactive 1:1 square crop with zoom, rotation, and lighting adjustments. Displays on your Hero section.
                      </p>
                      {profileForm.avatar && (
                        <button
                          type="button"
                          className="text-xs text-red-400 hover:underline mt-1 inline-block"
                          onClick={() => setProfileForm((prev) => ({ ...prev, avatar: "" }))}
                        >
                          Remove avatar
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <label className="field-label">
                  Your Full Name

                  <input
                    className="field-input"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Professional Role / Subtitle
                  <input
                    className="field-input"
                    required
                    value={profileForm.role}
                    onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                  />
                </label>

                <label className="field-label project-editor-wide">
                  Hero Tagline / Pitch
                  <textarea
                    className="field-input"
                    rows={2}
                    value={profileForm.tagline}
                    onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Availability Status
                  <input
                    className="field-input"
                    value={profileForm.status}
                    onChange={(e) => setProfileForm({ ...profileForm, status: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Current Location
                  <input
                    className="field-input"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  />
                </label>

                <label className="field-label project-editor-wide">
                  College / University
                  <input
                    className="field-input"
                    value={profileForm.education}
                    onChange={(e) => setProfileForm({ ...profileForm, education: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Hero Note Title
                  <input
                    className="field-input"
                    value={profileForm.heroNoteTitle}
                    onChange={(e) => setProfileForm({ ...profileForm, heroNoteTitle: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Hero Note Description
                  <input
                    className="field-input"
                    value={profileForm.heroNoteCopy}
                    onChange={(e) => setProfileForm({ ...profileForm, heroNoteCopy: e.target.value })}
                  />
                </label>
              </div>

              <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end">
                <button className="btn-primary" type="submit">
                  <Save size={16} /> Save Profile Changes
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 3: ABOUT & BIO */}
        {activeTab === "about" && (
          <section className="admin-projects">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Story &amp; Goals</p>
                <h2>About Me &amp; Career Aspirations</h2>
                <p className="text-sm" style={{ color: "var(--text-muted)", marginTop: 4 }}>
                  Update your personal introduction paragraphs, goal banner, and currently learning topics.
                </p>
              </div>
            </div>

            <form className="project-editor shadow-sm mt-6" onSubmit={saveAbout}>
              <div className="flex flex-col gap-5">
                <label className="field-label">
                  Bio Paragraph 1
                  <textarea
                    className="field-input mt-1"
                    rows={3}
                    value={aboutForm.bio1}
                    onChange={(e) => setAboutForm({ ...aboutForm, bio1: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Bio Paragraph 2
                  <textarea
                    className="field-input mt-1"
                    rows={3}
                    value={aboutForm.bio2}
                    onChange={(e) => setAboutForm({ ...aboutForm, bio2: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  My Career Goal (Highlighted Banner)
                  <textarea
                    className="field-input mt-1"
                    rows={2}
                    value={aboutForm.goal}
                    onChange={(e) => setAboutForm({ ...aboutForm, goal: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Currently Learning (comma separated)
                  <input
                    className="field-input mt-1"
                    value={aboutForm.learning}
                    onChange={(e) => setAboutForm({ ...aboutForm, learning: e.target.value })}
                  />
                </label>
              </div>

              <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end">
                <button className="btn-primary" type="submit">
                  <Save size={16} /> Save About Changes
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 4: SKILLS */}
        {activeTab === "skills" && (
          <section className="admin-projects">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Tech Stack</p>
                <h2>Skills &amp; Technologies</h2>
                <p className="text-sm" style={{ color: "var(--text-muted)", marginTop: 4 }}>
                  Enter skills as comma-separated values for each category.
                </p>
              </div>
            </div>

            <form className="project-editor shadow-sm mt-6" onSubmit={saveSkills}>
              <div className="flex flex-col gap-4">
                <label className="field-label">
                  Programming Languages
                  <input
                    className="field-input mt-1"
                    value={skillsForm.languages}
                    placeholder="JavaScript, TypeScript, Python, C++"
                    onChange={(e) => setSkillsForm({ ...skillsForm, languages: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Frontend Development
                  <input
                    className="field-input mt-1"
                    value={skillsForm.frontend}
                    placeholder="React, Next.js, Tailwind CSS"
                    onChange={(e) => setSkillsForm({ ...skillsForm, frontend: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Backend &amp; Databases
                  <input
                    className="field-input mt-1"
                    value={skillsForm.backend}
                    placeholder="Node.js, Express, MongoDB, PostgreSQL"
                    onChange={(e) => setSkillsForm({ ...skillsForm, backend: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Developer Tools &amp; Platforms
                  <input
                    className="field-input mt-1"
                    value={skillsForm.tools}
                    placeholder="Git, GitHub, VS Code, Postman"
                    onChange={(e) => setSkillsForm({ ...skillsForm, tools: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Currently Exploring &amp; Advanced
                  <input
                    className="field-input mt-1"
                    value={skillsForm.exploring}
                    placeholder="Generative AI, AI Agents, Docker, DevOps"
                    onChange={(e) => setSkillsForm({ ...skillsForm, exploring: e.target.value })}
                  />
                </label>
              </div>

              <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end">
                <button className="btn-primary" type="submit">
                  <Save size={16} /> Save Skills
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 5: MESSAGES */}
        {activeTab === "messages" && (
          <section className="admin-projects">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Contact Submissions</p>
                <h2>Inbox ({messages.length})</h2>
                <p className="text-sm" style={{ color: "var(--text-muted)", marginTop: 4 }}>
                  Inquiries submitted through your portfolio contact form.
                </p>
              </div>
              <button
                className="messages-refresh"
                type="button"
                onClick={loadMessages}
                disabled={status === "loading"}
                title="Refresh messages"
              >
                <RefreshCw size={16} className={status === "loading" ? "spin" : ""} /> Refresh
              </button>
            </div>

            <div className="message-stats mt-6">
              <div className="message-stat">
                <MessageCircle size={19} />
                <strong>{pagination?.total ?? messages.length}</strong>
                <span>total messages</span>
              </div>
              <div className="message-stat">
                <Mail size={19} />
                <strong>{messages.length ? "Active" : "Quiet"}</strong>
                <span>inbox status</span>
              </div>
              <div className="message-stat">
                <CalendarDays size={19} />
                <strong>{messages[0] ? formatDate(messages[0].receivedAt).split(",")[0] : "--"}</strong>
                <span>latest received</span>
              </div>
            </div>

            {status === "error" && <div className="messages-state messages-error my-4">{error}</div>}
            {status === "ready" && messages.length === 0 && (
              <div className="messages-state messages-empty my-8 p-12">
                <MessageCircle size={36} className="mx-auto text-gray-400 mb-3" />
                <h2>No messages yet</h2>
                <p>When visitors use your contact form, their notes will arrive here.</p>
              </div>
            )}
            {status === "loading" && <div className="messages-state my-8">Loading your inbox...</div>}

            {status === "ready" && messages.length > 0 && (
              <section className="message-list mt-6" aria-label="Contact messages">
                {messages.map((message, index) => (
                  <article className="message-card" key={message.id || `${message.email}-${message.receivedAt}`}>
                    <div className="message-card-top">
                      <span className={`message-number tone-${index % 4}`}>0{index + 1}</span>
                      <span className="message-date">
                        <CalendarDays size={14} /> {formatDate(message.receivedAt)}
                      </span>
                    </div>
                    <div className="message-person">
                      <span className="avatar">
                        <UserRound size={18} />
                      </span>
                      <div>
                        <h2>{message.name}</h2>
                        <a href={`mailto:${message.email}`}>{message.email}</a>
                      </div>
                    </div>
                    <p className="message-copy">{message.message}</p>
                    <div className="message-actions">
                      <a
                        className="message-reply"
                        href={`mailto:${message.email}?subject=Re: Your message from my portfolio`}
                      >
                        <Mail size={15} /> Reply by email
                      </a>
                      <button
                        className="message-delete"
                        type="button"
                        onClick={() => deleteMessage(message.id)}
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </section>
        )}
      </div>

      <ImageCropModal
        isOpen={showAvatarCrop}
        onClose={() => setShowAvatarCrop(false)}
        onSave={(dataUrl) => setProfileForm((prev) => ({ ...prev, avatar: dataUrl }))}
        initialImage={profileForm.avatar}
        title="Crop & Edit Profile Avatar"
        initialAspect="1:1"
      />
    </main>
  );
}

