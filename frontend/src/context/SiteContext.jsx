import React, { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_GALLERY, mergeGallery, mergeProjects, SITE } from "../data/site.js";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const API_URL = configuredApiUrl || (import.meta.env.DEV ? "http://localhost:5000" : "");

const SiteContext = createContext(null);

const STORAGE_SITE_KEY = "portfolio_live_site_profile";
const STORAGE_PROJECTS_KEY = "portfolio_live_projects";
const STORAGE_GALLERY_KEY = "portfolio_live_gallery";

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

function getInitialProjects() {
  try {
    const cached = window.localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return mergeProjects(parsed);
    }
  } catch (e) {
    console.warn("Could not load cached projects:", e);
  }
  return mergeProjects([]);
}

function getInitialGallery() {
  try {
    const cached = window.localStorage.getItem(STORAGE_GALLERY_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return mergeGallery(parsed);
    }
  } catch (e) {
    console.warn("Could not load cached gallery:", e);
  }
  return DEFAULT_GALLERY;
}

export function SiteProvider({ children }) {
  const [site, setSite] = useState(getInitialSite);
  const [projects, setProjects] = useState(getInitialProjects);
  const [gallery, setGallery] = useState(getInitialGallery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshData = async () => {
    setLoading(true);
    try {
      // Fetch projects & merge with default projects so none are lost
      const projRes = await fetch(`${API_URL}/api/projects`).catch(() => null);
      if (projRes && projRes.ok) {
        const projData = await projRes.json().catch(() => ({}));
        if (Array.isArray(projData.data)) {
          const merged = mergeProjects(projData.data);
          setProjects(merged);
          try {
            window.localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(merged));
          } catch (_) {}
        }
      }

      // Fetch site profile
      const siteRes = await fetch(`${API_URL}/api/site`).catch(() => null);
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

      // Fetch gallery
      const galleryRes = await fetch(`${API_URL}/api/gallery`).catch(() => null);
      if (galleryRes && galleryRes.ok) {
        const galleryData = await galleryRes.json().catch(() => ({}));
        if (Array.isArray(galleryData.data)) {
          const merged = mergeGallery(galleryData.data);
          setGallery(merged);
          try {
            window.localStorage.setItem(STORAGE_GALLERY_KEY, JSON.stringify(merged));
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

  const updateSiteProfile = async (nextSiteData, credentials) => {
    const headers = {
      "Content-Type": "application/json",
      ...(credentials ? {
        "x-admin-email": credentials.email,
        "x-admin-code": credentials.code,
      } : {}),
    };

    // Optimistic local update
    const merged = { ...site, ...nextSiteData };
    setSite(merged);
    try {
      window.localStorage.setItem(STORAGE_SITE_KEY, JSON.stringify(merged));
    } catch (_) {}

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
      return { ok: true, data: result.data };
    } catch (err) {
      console.error("Site save error:", err);
      return { ok: false, error: err.message || "Failed to save profile." };
    }
  };

  const saveProject = async (projectData, credentials) => {
    const headers = {
      "Content-Type": "application/json",
      ...(credentials ? {
        "x-admin-email": credentials.email,
        "x-admin-code": credentials.code,
      } : {}),
    };

    try {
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
      setProjects((current) => {
        const index = current.findIndex((p) => (p.id || p.name) === (saved.id || saved.name));
        const updated = index >= 0
          ? current.map((p, i) => (i === index ? saved : p))
          : [saved, ...current];
        try {
          window.localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(updated));
        } catch (_) {}
        return updated;
      });

      return { ok: true, data: saved };
    } catch (err) {
      console.error("Save project error:", err);
      return { ok: false, error: err.message || "Could not save project." };
    }
  };

  const deleteProject = async (projectId, credentials) => {
    const headers = {
      ...(credentials ? {
        "x-admin-email": credentials.email,
        "x-admin-code": credentials.code,
      } : {}),
    };

    try {
      const response = await fetch(`${API_URL}/api/projects/${encodeURIComponent(projectId)}`, {
        method: "DELETE",
        headers,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Failed to delete project.");
      }

      setProjects((current) => {
        const filtered = current.filter((p) => (p.id || p.name) !== projectId);
        try {
          window.localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(filtered));
        } catch (_) {}
        return filtered;
      });

      return { ok: true };
    } catch (err) {
      console.error("Delete project error:", err);
      return { ok: false, error: err.message || "Could not delete project." };
    }
  };

  const saveGalleryItem = async (photoData, credentials) => {
    const headers = {
      "Content-Type": "application/json",
      ...(credentials ? {
        "x-admin-email": credentials.email,
        "x-admin-code": credentials.code,
      } : {}),
    };

    try {
      const response = await fetch(`${API_URL}/api/gallery`, {
        method: "POST",
        headers,
        body: JSON.stringify(photoData),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Could not save image.");
      }

      const saved = result.data;
      setGallery((current) => {
        const index = current.findIndex((item) => item.id === saved.id);
        const updated = index >= 0
          ? current.map((item, i) => (i === index ? saved : item))
          : [saved, ...current];
        try {
          window.localStorage.setItem(STORAGE_GALLERY_KEY, JSON.stringify(updated));
        } catch (_) {}
        return updated;
      });

      return { ok: true, data: saved };
    } catch (err) {
      console.error("Save gallery error:", err);
      return { ok: false, error: err.message || "Could not save image." };
    }
  };

  const deleteGalleryItem = async (photoId, credentials) => {
    const headers = {
      ...(credentials ? {
        "x-admin-email": credentials.email,
        "x-admin-code": credentials.code,
      } : {}),
    };

    try {
      const response = await fetch(`${API_URL}/api/gallery/${encodeURIComponent(photoId)}`, {
        method: "DELETE",
        headers,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Failed to delete image.");
      }

      setGallery((current) => {
        const filtered = current.filter((item) => item.id !== photoId);
        try {
          window.localStorage.setItem(STORAGE_GALLERY_KEY, JSON.stringify(filtered));
        } catch (_) {}
        return filtered;
      });

      return { ok: true };
    } catch (err) {
      console.error("Delete gallery error:", err);
      return { ok: false, error: err.message || "Could not delete image." };
    }
  };

  return (
    <SiteContext.Provider
      value={{
        site,
        projects,
        gallery,
        loading,
        error,
        refreshData,
        updateSiteProfile,
        saveProject,
        deleteProject,
        saveGalleryItem,
        deleteGalleryItem,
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
