import React, { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Projects from "./components/Projects.jsx";
import Showcase from "./components/Showcase.jsx";
import Approach from "./components/Approach.jsx";
import Focus from "./components/Focus.jsx";
import Skills from "./components/Skills.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import Messages from "./components/Messages.jsx";
import LegalPage from "./components/LegalPage.jsx";
import { TABS } from "./data/site.js";
import { useActiveSection } from "./hooks/useActiveSection.js";
import { SiteProvider } from "./context/SiteContext.jsx";

const SECTION_IDS = TABS.map((t) => t.id);

function PortfolioMain() {
  const active = useActiveSection(SECTION_IDS);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="relative">
      <Navbar active={active} onNavigate={scrollTo} />
      <main>
        <Hero onNavigate={scrollTo} />
        <About />
        <Projects />
        <Showcase />
        <Approach />
        <Focus />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => {
      // Whenever navigating history (back/forward), always clear admin credentials
      // so returning to /admin requires signing in again.
      try {
        window.sessionStorage.removeItem("portfolio_admin");
      } catch (_) {}
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (path) => {
    // Purge admin credentials whenever leaving /admin or moving back
    try {
      window.sessionStorage.removeItem("portfolio_admin");
    } catch (_) {}
    window.history.pushState({}, "", path);
    setPathname(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isAdmin = pathname === "/admin" || pathname === "/messages";
  const legalDocument =
    pathname === "/privacy-policy" ? "privacy" : pathname === "/terms" ? "terms" : null;

  return (
    <SiteProvider>
      {legalDocument ? (
        <LegalPage type={legalDocument} />
      ) : isAdmin ? (
        <Messages onNavigateHome={() => navigate("/")} />
      ) : (
        <PortfolioMain />
      )}
    </SiteProvider>
  );
}
