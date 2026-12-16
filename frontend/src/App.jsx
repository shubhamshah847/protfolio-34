import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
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
import GoogleCallback from "./components/GoogleCallback.jsx";
import { TABS } from "./data/site.js";
import { useActiveSection } from "./hooks/useActiveSection.js";
import { SiteProvider } from "./context/SiteContext.jsx";

const SECTION_IDS = TABS.map((t) => t.id);

function PortfolioMain({ googleConnected, onDismissGoogleNotice }) {
  const active = useActiveSection(SECTION_IDS);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="relative">
      {googleConnected && (
        <div className="google-connected-notice" role="status" aria-live="polite">
          <CheckCircle2 size={20} aria-hidden="true" />
          <div>
            <strong>Google connected</strong>
            <p>Your Google account is ready to use.</p>
          </div>
          <button
            type="button"
            onClick={onDismissGoogleNotice}
            aria-label="Dismiss Google connected notice"
          >
            <X size={17} />
          </button>
        </div>
      )}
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
  const [googleConnected, setGoogleConnected] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("google_connection_notice") === "connected") {
        window.sessionStorage.removeItem("google_connection_notice");
        setGoogleConnected(true);
      }
    } catch (_) {}
  }, []);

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
  const isGoogleCallback = pathname === "/google/callback";
  const legalDocument =
    pathname === "/privacy-policy" ? "privacy" : pathname === "/terms" ? "terms" : null;

  return (
    <SiteProvider>
      {isGoogleCallback ? (
        <GoogleCallback />
      ) : legalDocument ? (
        <LegalPage type={legalDocument} />
      ) : isAdmin ? (
        <Messages onNavigateHome={() => navigate("/")} />
      ) : (
        <PortfolioMain
          googleConnected={googleConnected}
          onDismissGoogleNotice={() => setGoogleConnected(false)}
        />
      )}
    </SiteProvider>
  );
}
