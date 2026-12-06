import React, { createContext, useContext, useEffect, useState } from "react";
import { mergeProjects, normalizeProjectId, SITE } from "../data/site.js";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const API_URL = configuredApiUrl || (import.meta.env.DEV ? "http://localhost:5000" : "");

const SiteContext = createContext(null);

const STORAGE_SITE_KEY = "portfolio_live_site_profile";
const STORAGE_PROJECTS_KEY = "portfolio_live_projects";
const STORAGE_PROJECTS_INIT_KEY = "portfolio_live_projects_initialized";

function getInitialSite() {
  try {
    const cached = window.localStorage.getItem(STORAGE_SITE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.name) return { ...SITE, ...parsed };
    }
  } catch (e) {
    console.warn("Could not load cached site profile:", e);
  }
  return SITE;
}

function getInitialProjectsInitialized() {
  try {
    return window.localStorage.getItem(STORAGE_PROJECTS_INIT_KEY) === "true";
  } catch {
    return false;
  }
}

function getInitialProjects() {
  const initialized = getInitialProjectsInitialized();
  try {
    const cached = window.localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && (parsed.length > 0 || initialized)) {
        return mergeProjects(parsed, initialized);
      }
    }
  } catch (e) {
    console.warn("Could not load cached projects:", e);
  }
  return mergeProjects([], initialized);
}

function buildAuthHeaders(credentials, includeJson = false) {
  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(credentials
      ? {
          "x-admin-email": credentials.email,
          "x-admin-code": credentials.code,
        }
      : {}),
  };
}

export function SiteProvider({ children }) {
  const [site, setSite] = useState(getInitialSite);
  const [projects, setProjects] = useState(getInitialProjects);
  const [projectsInitialized, setProjectsInitialized] = useState(getInitialProjectsInitialized);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const persistProjects = (nextProjects, initialized) => {
    try {
      window.localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(nextProjects));
      window.localStorage.setItem(STORAGE_PROJECTS_INIT_KEY, String(Boolean(initialized)));
    } catch (_) {}
  };

  const refreshData = async () => {
    setLoading(true);
    setError("");
    try {
      const [projRes, siteRes] = await Promise.all([
        fetch(`${API_URL}/api/projects`).catch(() => null),
        fetch(`${API_URL}/api/site`).catch(() => null),
      ]);

      if (projRes && projRes.ok) {
        const projData = await projRes.json().catch(() => ({}));
        if (Array.isArray(projData.data)) {
          const initialized = Boolean(projData.initialized || projData.data.length > 0);
          const merged = mergeProjects(projData.data, initialized);
          setProjects(merged);
          setProjectsInitialized(initialized);
          persistProjects(merged, initialized);
        }
      }

      if (siteRes && siteRes.ok) {
        const siteData = await siteRes.json().catch(() => ({}));
        if (siteData.data && siteData.data.name) {
          const merged = { ...SITE, ...siteData.data };
          setSite(merged);
          try {
            window.localStorage.setItem(STORAGE_SITE_KEY, JSON.stringify(merged));
          } catch (_) {}
        }
      }
    } catch (err) {
      console.warn("Could not fetch remote portfolio data:", err);
      setError("Using offline data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const seedOtherDefaultsIfNeeded = async (excludeId, credentials) => {
    if (projectsInitialized) return;
    const headers = buildAuthHeaders(credentials, true);
    const others = projects.filter((p) => normalizeProjectId(p) !== excludeId);
    await Promise.all(
      others.map((proj) =>
        fetch(`${API_URL}/api/projects`, {
          method: "POST",
          headers,
          body: JSON.stringify(proj),
        }).catch(() => null)
      )
    );
  };

  const updateSiteProfile = async (nextSiteData, credentials) => {
    const headers = buildAuthHeaders(credentials, true);
    const merged = { ...site, ...nextSiteData };

    try {
      const response = await fetch(`${API_URL}/api/site`, {
        method: "POST",
        headers,
        body: JSON.stringify(merged),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Failed to save profile to database.");
      }

      const savedSite = { ...SITE, ...(result.data || merged) };
      setSite(savedSite);
      try {
        window.localStorage.setItem(STORAGE_SITE_KEY, JSON.stringify(savedSite));
      } catch (_) {}
      return { ok: true, data: savedSite, status: response.status };
    } catch (err) {
      console.error("Site save error:", err);
      return { ok: false, error: err.message || "Failed to save profile." };
    }
  };

  const saveProject = async (projectData, credentials) => {
    const headers = buildAuthHeaders(credentials, true);
    const targetId = normalizeProjectId(projectData);

    try {
      await seedOtherDefaultsIfNeeded(targetId, credentials);

      const response = await fetch(`${API_URL}/api/projects`, {
        method: "POST",
        headers,
        body: JSON.stringify(projectData),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Failed to save project.");
      }

      const saved = result.data;
      setProjectsInitialized(true);
      setProjects((current) => {
        const savedId = normalizeProjectId(saved);
        const index = current.findIndex((p) => normalizeProjectId(p) === savedId);
        const updated =
          index >= 0 ? current.map((p, i) => (i === index ? saved : p)) : [saved, ...current];
        persistProjects(updated, true);
        return updated;
      });

      return { ok: true, data: saved };
    } catch (err) {
      console.error("Save project error:", err);
      return { ok: false, error: err.message || "Could not save project." };
    }
  };

  const deleteProject = async (projectId, credentials) => {
    const headers = buildAuthHeaders(credentials);
    const normalizedTarget = normalizeProjectId({ id: projectId });

    try {
      await seedOtherDefaultsIfNeeded(normalizedTarget, credentials);

      const response = await fetch(`${API_URL}/api/projects/${encodeURIComponent(normalizedTarget)}`, {
        method: "DELETE",
        headers,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Failed to delete project.");
      }

      setProjectsInitialized(true);
      setProjects((current) => {
        const filtered = current.filter((p) => normalizeProjectId(p) !== normalizedTarget);
        persistProjects(filtered, true);
        return filtered;
      });

      return { ok: true };
    } catch (err) {
      console.error("Delete project error:", err);
      return { ok: false, error: err.message || "Could not delete project." };
    }
  };

  return (
    <SiteContext.Provider
      value={{
        site,
        projects,
        loading,
        error,
        refreshData,
        updateSiteProfile,
        saveProject,
        deleteProject,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error("useSite must be used within a SiteProvider");
  }
  return context;
}
