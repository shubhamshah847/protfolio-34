import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  Crop,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  ImagePlus,
  Lock,
  Mail,
  MessageCircle,
  RefreshCw,
  Save,
  Search,
  Trash2,
  User,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import AdminProjects from "./AdminProjects.jsx";
import AdminShowcase from "./AdminShowcase.jsx";
import ImageCropModal from "./ImageCropModal.jsx";
import { API_URL, useSite } from "../context/SiteContext.jsx";

function formatDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function getSocialUrl(socials, label) {
  if (!Array.isArray(socials)) return "";
  const match = socials.find((s) => String(s.label || "").toLowerCase() === label.toLowerCase());
  return match?.href || "";
}

function getFactValue(facts, key) {
  if (!Array.isArray(facts)) return "";
  const match = facts.find((f) => String(f.k || "").toLowerCase() === key.toLowerCase());
  return match?.v || "";
}

function splitCommaList(value = "") {
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function Messages({ onNavigateHome }) {
  const { site, projects, updateSiteProfile, refreshData } = useSite();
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
  const [showCode, setShowCode] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [messageSearch, setMessageSearch] = useState("");
  const [copiedEmailId, setCopiedEmailId] = useState(null);
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState(null);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [savingSection, setSavingSection] = useState("");

  const notify = (text, type = "success") => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ text, type });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: site?.name || "",
    role: site?.role || "",
    email: site?.email || "",
    status: site?.status || "open to internships & opportunities",
    location: site?.location || "",
    education: site?.education || "",
    tagline: site?.tagline || "",
    avatar: site?.avatar || "",
    heroNoteTitle: site?.heroNoteTitle || "Building useful things for the web.",
    heroNoteCopy: site?.heroNoteCopy || "",
    githubUrl: getSocialUrl(site?.socials, "GitHub"),
    linkedinUrl: getSocialUrl(site?.socials, "LinkedIn"),
  });

  // About Form State
  const [aboutForm, setAboutForm] = useState({
    bio1: Array.isArray(site?.about) ? site.about[0] || "" : site?.about || "",
    bio2: Array.isArray(site?.about) ? site.about[1] || "" : "",
    goal: site?.goal || "",
    learning: Array.isArray(site?.learning) ? site.learning.join(", ") : "",
    focusFact: getFactValue(site?.facts, "focus"),
    exploringFact: getFactValue(site?.facts, "exploring"),
  });

  // Skills Form State
  const [skillsForm, setSkillsForm] = useState({
    languages: (site?.skills?.languages || []).join(", "),
    frontend: (site?.skills?.frontend || []).join(", "),
    backend: (site?.skills?.backend || []).join(", "),
    tools: (site?.skills?.tools || []).join(", "),
    exploring: (site?.skills?.exploring || []).join(", "),
  });

  const [legalForm, setLegalForm] = useState({
    privacyPolicy: site?.privacyPolicy || "",
    termsOfService: site?.termsOfService || "",
  });

  // Sync state when site context changes
  useEffect(() => {
    if (!site) return;
    setProfileForm({
      name: site.name || "",
      role: site.role || "",
      email: site.email || "",
      status: site.status || "open to internships & opportunities",
      location: site.location || "",
      education: site.education || "",
      tagline: site.tagline || "",
      avatar: site.avatar || "",
      heroNoteTitle: site.heroNoteTitle || "Building useful things for the web.",
      heroNoteCopy: site.heroNoteCopy || "",
      githubUrl: getSocialUrl(site.socials, "GitHub"),
      linkedinUrl: getSocialUrl(site.socials, "LinkedIn"),
    });

    setAboutForm({
      bio1: Array.isArray(site.about) ? site.about[0] || "" : site.about || "",
      bio2: Array.isArray(site.about) ? site.about[1] || "" : "",
      goal: site.goal || "",
      learning: Array.isArray(site.learning) ? site.learning.join(", ") : "",
      focusFact: getFactValue(site.facts, "focus"),
      exploringFact: getFactValue(site.facts, "exploring"),
    });

    setSkillsForm({
      languages: (site.skills?.languages || []).join(", "),
      frontend: (site.skills?.frontend || []).join(", "),
      backend: (site.skills?.backend || []).join(", "),
      tools: (site.skills?.tools || []).join(", "),
      exploring: (site.skills?.exploring || []).join(", "),
    });

    setLegalForm({
      privacyPolicy: site.privacyPolicy || "",
      termsOfService: site.termsOfService || "",
    });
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
    setLoggingIn(true);
    const nextCredentials = { email: loginForm.email.trim(), code: loginForm.code };
    try {
      const response = await fetch(`${API_URL}/api/message?limit=50`, {
        headers: { "x-admin-email": nextCredentials.email, "x-admin-code": nextCredentials.code },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Admin access denied. Check your credentials.");
      }
      window.sessionStorage.setItem("portfolio_admin", JSON.stringify(nextCredentials));
      setCredentials(nextCredentials);
      setMessages(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || null);
      setStatus("ready");
    } catch (requestError) {
      setError(requestError.message || "Admin access denied.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem("portfolio_admin");
    } catch (_) {}
    setCredentials(null);
    setMessages([]);
    setStatus("idle");
  };

  const deleteMessage = async (messageId) => {
    setConfirmDeleteMsgId(null);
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
      notify("Message deleted.", "success");
    } catch (requestError) {
      const msg = requestError.message || "Could not delete message.";
      setError(msg);
      notify(msg, "error");
    }
  };

  const handleCopyEmail = async (message) => {
    try {
      await navigator.clipboard.writeText(message.email);
      setCopiedEmailId(message.id);
      setTimeout(() => setCopiedEmailId(null), 1800);
    } catch {
      notify(`Email: ${message.email}`, "success");
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingSection("profile");

    const nextSocials = [];
    if (profileForm.githubUrl.trim()) {
      nextSocials.push({ label: "GitHub", href: profileForm.githubUrl.trim(), icon: "Github" });
    }
    if (profileForm.linkedinUrl.trim()) {
      nextSocials.push({ label: "LinkedIn", href: profileForm.linkedinUrl.trim(), icon: "Linkedin" });
    }
    if (profileForm.email.trim()) {
      nextSocials.push({ label: "Email", href: `mailto:${profileForm.email.trim()}`, icon: "Mail" });
    }

    const { githubUrl, linkedinUrl, ...restProfile } = profileForm;
    const res = await updateSiteProfile(
      {
        ...restProfile,
        ...(nextSocials.length > 0 ? { socials: nextSocials } : {}),
      },
      credentials
    );
    setSavingSection("");

    if (res.ok) {
      notify("Profile saved — live on website.", "success");
    } else {
      notify(res.error || "Error saving profile.", "error");
    }
  };

  const saveAbout = async (e) => {
    e.preventDefault();
    setSavingSection("about");
    const learningArray = splitCommaList(aboutForm.learning);
    const aboutParagraphs = [aboutForm.bio1, aboutForm.bio2].map((s) => s.trim()).filter(Boolean);

    const nextFacts = [
      { k: "education", v: site?.education || "BMSIT&M, Bengaluru" },
      { k: "focus", v: aboutForm.focusFact.trim() || "Full-Stack Web Development" },
      { k: "exploring", v: aboutForm.exploringFact.trim() || "Generative AI & AI Agents" },
      { k: "goal", v: aboutForm.goal.trim() || site?.goal || "Software Engineer" },
    ];

    const res = await updateSiteProfile(
      {
        about: aboutParagraphs,
        goal: aboutForm.goal,
        learning: learningArray,
        facts: nextFacts,
      },
      credentials
    );
    setSavingSection("");

    if (res.ok) {
      notify("About section saved — live on website.", "success");
    } else {
      notify(res.error || "Error saving about section.", "error");
    }
  };

  const saveSkills = async (e) => {
    e.preventDefault();
    setSavingSection("skills");

    const skillsObject = {
      languages: splitCommaList(skillsForm.languages),
      frontend: splitCommaList(skillsForm.frontend),
      backend: splitCommaList(skillsForm.backend),
      tools: splitCommaList(skillsForm.tools),
      exploring: splitCommaList(skillsForm.exploring),
    };

    const res = await updateSiteProfile({ skills: skillsObject }, credentials);
    setSavingSection("");

    if (res.ok) {
      notify("Skills saved — live on website.", "success");
    } else {
      notify(res.error || "Error saving skills.", "error");
    }
  };

  const saveLegalPages = async (e) => {
    e.preventDefault();
    const privacyPolicy = legalForm.privacyPolicy.trim();
    const termsOfService = legalForm.termsOfService.trim();
    if (!privacyPolicy || !termsOfService) {
      notify("Both legal pages need content before they can be saved.", "error");
      return;
    }

    setSavingSection("legal");
    const res = await updateSiteProfile({ privacyPolicy, termsOfService }, credentials);
    setSavingSection("");

    if (res.ok) {
      notify("Legal pages saved — live on website.", "success");
    } else {
      notify(res.error || "Error saving legal pages.", "error");
    }
  };

  useEffect(() => {
    if (credentials) loadMessages();
  }, [credentials]);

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

  const filteredMessages = useMemo(() => {
    const q = messageSearch.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) =>
      `${m.name || ""} ${m.email || ""} ${m.message || ""}`.toLowerCase().includes(q)
    );
  }, [messages, messageSearch]);

  const totalSkillsCount = useMemo(() => {
    return Object.values(skillsForm).reduce((sum, v) => sum + splitCommaList(v).length, 0);
  }, [skillsForm]);

  const learningPreview = useMemo(() => splitCommaList(aboutForm.learning), [aboutForm.learning]);

  if (!credentials) {
    return (
      <main className="messages-page admin-login-page">
        <div className="admin-login admin-card-animate p-8 rounded-2xl border bg-white" style={{ borderColor: "var(--border)", boxShadow: "var(--shadow-soft)" }}>
          <div className="flex items-center justify-between mb-6">
            <button className="messages-back mono" type="button" onClick={handleExitAdmin}>
              <ArrowLeft size={15} /> Portfolio
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] mono" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              <Lock size={12} /> Admin
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Sign in<span className="title-mark">.</span>
          </h1>
          <p className="text-sm mt-2 mb-6" style={{ color: "var(--text-muted)" }}>
            Manage your projects, bio, skills, and inbox in one place.
          </p>

          <form className="admin-login-form" onSubmit={handleLogin}>
            <label className="field-label" htmlFor="admin-email">Admin Email</label>
            <input
              id="admin-email"
              className="field-input"
              type="email"
              autoComplete="email"
              required
              placeholder="you@domain.com"
              value={loginForm.email}
              onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
            />

            <label className="field-label" htmlFor="admin-code">Secret Code</label>
            <div className="relative">
              <input
                id="admin-code"
                className="field-input !pr-10"
                type={showCode ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Enter secret code"
                value={loginForm.code}
                onChange={(event) => setLoginForm({ ...loginForm, code: event.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                aria-label={showCode ? "Hide secret code" : "Show secret code"}
              >
                {showCode ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && (
              <div className="mt-2 p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 mono flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button className="btn-primary mt-4 w-full justify-center" type="submit" disabled={loggingIn}>
              {loggingIn ? "Verifying..." : "Open Control Center"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const TABS_CONFIG = [
    { id: "projects", label: "Projects", count: projects.length, icon: FolderGit2 },
    { id: "showcase", label: "Showcase", count: Array.isArray(site?.showcase) ? site.showcase.length : 3, icon: ImageIcon },
    { id: "profile", label: "Profile & Hero", icon: User },
    { id: "about", label: "About & Bio", icon: GraduationCap },
    { id: "skills", label: "Skills", count: totalSkillsCount, icon: Wrench },
    { id: "legal", label: "Legal", icon: FileText },
    { id: "messages", label: "Inbox", count: messages.length, icon: Mail },
  ];

  return (
    <main className="messages-page pb-24">
      <div className="messages-shell">
        {/* Sticky frosted top bar */}
        <header className="admin-topbar sticky top-3 z-30 flex-wrap gap-3 px-4 py-3 rounded-xl border bg-white/85 backdrop-blur-md" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <button className="messages-back mono font-medium" type="button" onClick={handleExitAdmin}>
              <ArrowLeft size={15} /> Back to site
            </button>
            <span className="nav-status mono">
              <span className="nav-status-dot" /> Live
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="mono text-[11px] hidden sm:inline px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-600">
              {credentials.email}
            </span>
            <button
              className="messages-refresh !py-1.5 !px-3 text-xs"
              type="button"
              onClick={() => {
                refreshData();
                loadMessages();
                notify("Synced with server.", "success");
              }}
              title="Refresh live data"
            >
              <RefreshCw size={13} className={status === "loading" ? "spin" : ""} /> Sync
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="btn-primary !py-1.5 !px-3 !text-xs"
            >
              <ExternalLink size={13} /> Open Site
            </a>
            <button className="messages-refresh !py-1.5 !px-3 text-xs" type="button" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </header>

        {/* Dashboard Title & Quick Overview Strip */}
        <div className="mt-8">
          <p className="admin-eyebrow">Control Center</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            Portfolio Manager<span className="title-mark">.</span>
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-muted)" }}>
            Everything on your site can be edited right here. Pick a section below to get started.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className="admin-overview-card text-left"
            >
              <span className="mono text-[11px] text-zinc-500 uppercase">Projects</span>
              <strong className="text-2xl font-bold mt-1 block">{projects.length}</strong>
              <span className="text-xs text-zinc-400">Live builds</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("messages")}
              className="admin-overview-card text-left"
            >
              <span className="mono text-[11px] text-zinc-500 uppercase">Inbox</span>
              <strong className="text-2xl font-bold mt-1 block">{pagination?.total ?? messages.length}</strong>
              <span className="text-xs text-zinc-400">Visitor notes</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("skills")}
              className="admin-overview-card text-left"
            >
              <span className="mono text-[11px] text-zinc-500 uppercase">Skills</span>
              <strong className="text-2xl font-bold mt-1 block">{totalSkillsCount}</strong>
              <span className="text-xs text-zinc-400">Listed tools</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className="admin-overview-card text-left"
            >
              <span className="mono text-[11px] text-zinc-500 uppercase">Status</span>
              <strong className="text-sm font-semibold mt-2 block truncate">{profileForm.status || "Available"}</strong>
              <span className="text-xs text-zinc-400">Edit hero &amp; links</span>
            </button>
          </div>
        </div>

        {/* Clean Segmented Navigation Tabs */}
        <nav className="admin-pill-nav mt-7" aria-label="Admin sections">
          {TABS_CONFIG.map(({ id, label, count, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`admin-pill-tab mono ${isActive ? "active" : ""}`}
              >
                <Icon size={15} />
                <span>{label}</span>
                {typeof count === "number" && (
                  <span className={`admin-pill-count ${isActive ? "active" : ""}`}>{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: PROJECTS */}
        {activeTab === "projects" && (
          <div className="admin-card-animate">
            <AdminProjects credentials={credentials} onNotify={notify} />
          </div>
        )}

        {/* TAB 1B: VISUAL SHOWCASE */}
        {activeTab === "showcase" && (
          <AdminShowcase credentials={credentials} onNotify={notify} />
        )}

        {/* TAB 2: PROFILE & HERO */}
        {activeTab === "profile" && (
          <section className="admin-panel-section admin-card-animate">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Identity &amp; Links</p>
                <h2>Profile &amp; Hero</h2>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  Update your headline info, photo, contact email, and social URLs.
                </p>
              </div>
            </div>

            <form className="project-editor" onSubmit={saveProfile}>
              <div className="project-editor-grid">
                <div className="project-editor-wide pb-4 border-b" style={{ borderColor: "var(--border)" }}>
                  <span className="field-label mb-2 block">Profile Photo</span>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {profileForm.avatar ? (
                      <div className="relative group rounded-full overflow-hidden border w-20 h-20 bg-zinc-100 flex items-center justify-center shrink-0" style={{ borderColor: "var(--border)" }}>
                        <img src={profileForm.avatar} alt="Avatar preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setShowAvatarCrop(true)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 text-white text-[11px] font-semibold transition-opacity"
                        >
                          <Crop size={13} /> Edit
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAvatarCrop(true)}
                        className="w-20 h-20 rounded-full border-2 border-dashed border-zinc-300 hover:border-zinc-900 cursor-pointer flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors p-2 text-center shrink-0 bg-zinc-50"
                      >
                        <ImagePlus size={18} className="mb-1" />
                        <span className="text-[10px] mono">Photo</span>
                      </button>
                    )}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        className="btn-ghost !py-2 !px-3 !text-xs"
                        onClick={() => setShowAvatarCrop(true)}
                      >
                        <Crop size={14} /> {profileForm.avatar ? "Adjust / Replace Photo" : "Upload & Crop Photo"}
                      </button>
                      {profileForm.avatar && (
                        <button
                          type="button"
                          className="text-xs text-red-600 hover:underline px-2 py-1"
                          onClick={() => setProfileForm((prev) => ({ ...prev, avatar: "" }))}
                        >
                          Remove
                        </button>
                      )}
                      <p className="text-xs text-zinc-500 w-full mt-0.5">
                        1:1 crop with zoom, rotation, and brightness adjustments.
                      </p>
                    </div>
                  </div>
                </div>

                <label className="field-label">
                  Full Name
                  <input
                    className="field-input"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Role / Subtitle
                  <input
                    className="field-input"
                    required
                    value={profileForm.role}
                    onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                  />
                </label>

                <label className="field-label project-editor-wide">
                  Hero Tagline
                  <textarea
                    className="field-input"
                    rows={2}
                    value={profileForm.tagline}
                    onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Availability Badge
                  <input
                    className="field-input"
                    value={profileForm.status}
                    onChange={(e) => setProfileForm({ ...profileForm, status: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Location
                  <input
                    className="field-input"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Contact Email
                  <input
                    className="field-input"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  College / University
                  <input
                    className="field-input"
                    value={profileForm.education}
                    onChange={(e) => setProfileForm({ ...profileForm, education: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  GitHub URL
                  <input
                    className="field-input"
                    placeholder="https://github.com/..."
                    value={profileForm.githubUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  LinkedIn URL
                  <input
                    className="field-input"
                    placeholder="https://www.linkedin.com/in/..."
                    value={profileForm.linkedinUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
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
                  Hero Note Copy
                  <input
                    className="field-input"
                    value={profileForm.heroNoteCopy}
                    onChange={(e) => setProfileForm({ ...profileForm, heroNoteCopy: e.target.value })}
                  />
                </label>
              </div>

              <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end" style={{ borderColor: "var(--border)" }}>
                <button className="btn-primary" type="submit" disabled={savingSection === "profile"}>
                  <Save size={15} /> {savingSection === "profile" ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 3: ABOUT & BIO */}
        {activeTab === "about" && (
          <section className="admin-panel-section admin-card-animate">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Story</p>
                <h2>About &amp; Bio</h2>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  Edit your introduction, quick facts, career goal, and learning topics.
                </p>
              </div>
            </div>

            <form className="project-editor" onSubmit={saveAbout}>
              <div className="project-editor-grid">
                <label className="field-label project-editor-wide">
                  Bio Paragraph 1
                  <textarea
                    className="field-input"
                    rows={3}
                    value={aboutForm.bio1}
                    onChange={(e) => setAboutForm({ ...aboutForm, bio1: e.target.value })}
                  />
                </label>

                <label className="field-label project-editor-wide">
                  Bio Paragraph 2
                  <textarea
                    className="field-input"
                    rows={3}
                    value={aboutForm.bio2}
                    onChange={(e) => setAboutForm({ ...aboutForm, bio2: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Primary Focus (Sidebar Fact)
                  <input
                    className="field-input"
                    value={aboutForm.focusFact}
                    placeholder="Full-Stack Web Development"
                    onChange={(e) => setAboutForm({ ...aboutForm, focusFact: e.target.value })}
                  />
                </label>

                <label className="field-label">
                  Currently Exploring (Sidebar Fact)
                  <input
                    className="field-input"
                    value={aboutForm.exploringFact}
                    placeholder="Generative AI & AI Agents"
                    onChange={(e) => setAboutForm({ ...aboutForm, exploringFact: e.target.value })}
                  />
                </label>

                <label className="field-label project-editor-wide">
                  Career Goal Banner
                  <textarea
                    className="field-input"
                    rows={2}
                    value={aboutForm.goal}
                    onChange={(e) => setAboutForm({ ...aboutForm, goal: e.target.value })}
                  />
                </label>

                <div className="project-editor-wide">
                  <label className="field-label">
                    Currently Learning (comma separated)
                    <input
                      className="field-input"
                      value={aboutForm.learning}
                      onChange={(e) => setAboutForm({ ...aboutForm, learning: e.target.value })}
                    />
                  </label>
                  {learningPreview.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {learningPreview.map((item) => (
                        <span key={item} className="skill-pill">
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end" style={{ borderColor: "var(--border)" }}>
                <button className="btn-primary" type="submit" disabled={savingSection === "about"}>
                  <Save size={15} /> {savingSection === "about" ? "Saving..." : "Save About Section"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 4: SKILLS */}
        {activeTab === "skills" && (
          <section className="admin-panel-section admin-card-animate">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Stack</p>
                <h2>Skills &amp; Technologies</h2>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  Separate items with commas — live pills update below as you type.
                </p>
              </div>
            </div>

            <form className="project-editor" onSubmit={saveSkills}>
              <div className="grid md:grid-cols-2 gap-5">
                {[
                  { key: "languages", label: "Programming Languages", placeholder: "JavaScript, TypeScript, Python, C++" },
                  { key: "frontend", label: "Frontend", placeholder: "React, Next.js, Tailwind CSS" },
                  { key: "backend", label: "Backend & Databases", placeholder: "Node.js, Express, MongoDB, PostgreSQL" },
                  { key: "tools", label: "Tools & Platforms", placeholder: "Git, GitHub, Docker" },
                  { key: "exploring", label: "Currently Exploring", placeholder: "Generative AI, AI Agents, Cloud & DevOps", wide: true },
                ].map((field) => {
                  const preview = splitCommaList(skillsForm[field.key]);
                  return (
                    <div key={field.key} className={field.wide ? "md:col-span-2" : ""}>
                      <label className="field-label">
                        {field.label}
                        <input
                          className="field-input mt-1.5"
                          value={skillsForm[field.key]}
                          placeholder={field.placeholder}
                          onChange={(e) => setSkillsForm({ ...skillsForm, [field.key]: e.target.value })}
                        />
                      </label>
                      {preview.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {preview.map((item) => (
                            <span key={item} className="skill-pill">
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="project-editor-actions pt-4 border-t mt-6 flex justify-end" style={{ borderColor: "var(--border)" }}>
                <button className="btn-primary" type="submit" disabled={savingSection === "skills"}>
                  <Save size={15} /> {savingSection === "skills" ? "Saving..." : "Save Skills"}
                </button>
              </div>
            </form>
          </section>
        )}

        {activeTab === "legal" && (
          <section className="admin-panel-section admin-card-animate">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">Policies</p>
                <h2>Privacy Policy &amp; Terms</h2>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  Edit the public legal pages. Use Markdown headings with <code>##</code>,
                  bullets with <code>-</code>, and bold text with <code>**text**</code>.
                </p>
              </div>
            </div>

            <form className="project-editor" onSubmit={saveLegalPages}>
              <div className="project-editor-grid">
                <label className="field-label project-editor-wide">
                  Privacy Policy
                  <textarea
                    className="field-input"
                    rows={24}
                    value={legalForm.privacyPolicy}
                    onChange={(e) =>
                      setLegalForm({ ...legalForm, privacyPolicy: e.target.value })
                    }
                    spellCheck="false"
                  />
                </label>

                <label className="field-label project-editor-wide">
                  Terms of Service
                  <textarea
                    className="field-input"
                    rows={24}
                    value={legalForm.termsOfService}
                    onChange={(e) =>
                      setLegalForm({ ...legalForm, termsOfService: e.target.value })
                    }
                    spellCheck="false"
                  />
                </label>
              </div>

              <div
                className="project-editor-actions pt-4 border-t mt-6 flex justify-end"
                style={{ borderColor: "var(--border)" }}
              >
                <button className="btn-primary" type="submit" disabled={savingSection === "legal"}>
                  <Save size={15} /> {savingSection === "legal" ? "Saving..." : "Save Legal Pages"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 5: MESSAGES */}
        {activeTab === "messages" && (
          <section className="admin-panel-section admin-card-animate">
            <div className="admin-section-heading flex-wrap">
              <div>
                <p className="admin-eyebrow">Contact Submissions</p>
                <h2>Inbox ({messages.length})</h2>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  Notes submitted from your portfolio contact form.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {messages.length > 0 && (
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="search"
                      value={messageSearch}
                      onChange={(e) => setMessageSearch(e.target.value)}
                      placeholder="Search inbox..."
                      className="field-input !pl-8 !py-2 !text-xs !w-48"
                    />
                  </div>
                )}
                <button
                  className="messages-refresh"
                  type="button"
                  onClick={loadMessages}
                  disabled={status === "loading"}
                >
                  <RefreshCw size={15} className={status === "loading" ? "spin" : ""} /> Refresh
                </button>
              </div>
            </div>

            <div className="message-stats mt-6">
              <div className="message-stat">
                <MessageCircle size={18} />
                <strong>{pagination?.total ?? messages.length}</strong>
                <span>total messages</span>
              </div>
              <div className="message-stat">
                <Mail size={18} />
                <strong>{messages.length ? "Active" : "Quiet"}</strong>
                <span>inbox status</span>
              </div>
              <div className="message-stat">
                <CalendarDays size={18} />
                <strong>{messages[0] ? formatDate(messages[0].receivedAt).split(",")[0] : "--"}</strong>
                <span>latest received</span>
              </div>
            </div>

            {status === "error" && <div className="messages-state messages-error my-4">{error}</div>}
            {status === "ready" && filteredMessages.length === 0 && (
              <div className="messages-state messages-empty my-6 p-12">
                <MessageCircle size={32} className="mx-auto text-zinc-400 mb-3" />
                <h2>{messageSearch ? "No matching messages" : "No messages yet"}</h2>
                <p className="text-sm mt-1">
                  {messageSearch ? "Try clearing your search filter." : "When visitors use your contact form, their notes will arrive here."}
                </p>
              </div>
            )}
            {status === "loading" && <div className="messages-state my-6">Loading your inbox...</div>}

            {status === "ready" && filteredMessages.length > 0 && (
              <section className="message-list mt-6" aria-label="Contact messages">
                {filteredMessages.map((message, index) => {
                  const isConfirming = confirmDeleteMsgId === message.id;
                  const isCopied = copiedEmailId === message.id;
                  return (
                    <article className="message-card" key={message.id || `${message.email}-${message.receivedAt}`}>
                      <div className="message-card-top">
                        <span className="message-number">{String(index + 1).padStart(2, "0")}</span>
                        <span className="message-date">
                          <CalendarDays size={14} /> {formatDate(message.receivedAt)}
                        </span>
                      </div>
                      <div className="message-person">
                        <span className="avatar">
                          <UserRound size={17} />
                        </span>
                        <div>
                          <h2>{message.name}</h2>
                          <a href={`mailto:${message.email}`}>{message.email}</a>
                        </div>
                      </div>
                      <p className="message-copy">{message.message}</p>
                      <div className="message-actions">
                        <div className="flex items-center gap-4 flex-wrap">
                          <a
                            className="message-reply"
                            href={`mailto:${message.email}?subject=Re: Your message from my portfolio`}
                          >
                            <Mail size={14} /> Reply
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(message)}
                            className="message-reply bg-transparent border-0 cursor-pointer"
                          >
                            {isCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                            {isCopied ? "Copied email" : "Copy email"}
                          </button>
                        </div>

                        {isConfirming ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => deleteMessage(message.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                            >
                              <Check size={13} /> Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMsgId(null)}
                              className="p-1 rounded-md text-zinc-500 hover:bg-zinc-100"
                              aria-label="Cancel delete"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="message-delete"
                            type="button"
                            onClick={() => setConfirmDeleteMsgId(message.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </section>
        )}
      </div>

      {/* Floating Frosted Blur Toast */}
      {toast && (
        <div
          role="status"
          className={`admin-toast mono ${toast.type === "error" ? "error" : "success"}`}
        >
          {toast.type === "error" ? <AlertCircle size={15} /> : <Check size={15} />}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 opacity-70 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X size={13} />
          </button>
        </div>
      )}

      <ImageCropModal
        isOpen={showAvatarCrop}
        onClose={() => setShowAvatarCrop(false)}
        onSave={(dataUrl) => setProfileForm((prev) => ({ ...prev, avatar: dataUrl }))}
        initialImage={profileForm.avatar}
        title="Crop & Edit Profile Photo"
        initialAspect="1:1"
      />
    </main>
  );
}
