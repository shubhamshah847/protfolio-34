import React, { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Projects from "./components/Projects.jsx";
import PhotoGallery from "./components/PhotoGallery.jsx";
import Skills from "./components/Skills.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import Messages from "./components/Messages.jsx";
import { TABS } from "./data/site.js";
import { useActiveSection } from "./hooks/useActiveSection.js";
import { SiteProvider } from "./context/SiteContext.jsx";

const SECTION_IDS = TABS.map((t) => t.id);

function PortfolioMain({ onNavigateToAdmin }) {
  const active = useActiveSection(SECTION_IDS);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="relative">
      <Navbar active={active} onNavigate={scrollTo} onOpenAdmin={onNavigateToAdmin} />
      <Hero onNavigate={scrollTo} />
      <About />
      <Projects />
      <PhotoGallery />
      <Skills />
      <Contact />
      <Footer onOpenAdmin={onNavigateToAdmin} />
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, "", path);
    setPathname(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isAdmin = pathname === "/admin" || pathname === "/messages";

  return (
    <SiteProvider>
      {isAdmin ? (
        <Messages onNavigateHome={() => navigate("/")} />
      ) : (
        <PortfolioMain onNavigateToAdmin={() => navigate("/admin")} />
      )}
    </SiteProvider>
  );
}

