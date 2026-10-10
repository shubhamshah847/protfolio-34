import React, { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Projects from "./components/Projects.jsx";
import Focus from "./components/Focus.jsx";
import Skills from "./components/Skills.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import Messages from "./components/Messages.jsx";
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
      <Hero onNavigate={scrollTo} />
      <About />
      <Projects />
      <section id="approach" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-24" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-2xl mb-10">
          <div className="section-label mono flex items-center gap-2" style={{ color: "#6ec6ca" }}>
            03 — signature approach
          </div>
          <h2 className="font-bold text-2xl sm:text-3xl mt-1 tracking-tight">
            How I turn an idea into something useful.
          </h2>
          <p className="mt-3" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
            A practical, curious approach: understand the problem, build the right foundations, then keep improving with feedback.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border p-6 bg-white/[0.02]" style={{ borderColor: "var(--border)" }}>
            <div className="mb-3 inline-flex items-center justify-center w-10 h-10 rounded-lg font-bold" style={{ background: "rgba(110, 198, 202, 0.12)", color: "#6ec6ca" }}>
              01
            </div>
            <h3 className="text-lg font-semibold mb-2">Product thinking</h3>
            <p style={{ color: "var(--text-muted)" }}>
              I focus on solving real user problems, not just making interfaces look polished.
            </p>
          </div>

          <div className="rounded-2xl border p-6 bg-white/[0.02]" style={{ borderColor: "var(--border)" }}>
            <div className="mb-3 inline-flex items-center justify-center w-10 h-10 rounded-lg font-bold" style={{ background: "rgba(239, 68, 68, 0.12)", color: "#ef4444" }}>
              02
            </div>
            <h3 className="text-lg font-semibold mb-2">Full-stack execution</h3>
            <p style={{ color: "var(--text-muted)" }}>
              I can move from UI, to APIs, to databases, and keep the whole product consistent.
            </p>
          </div>

          <div className="rounded-2xl border p-6 bg-white/[0.02]" style={{ borderColor: "var(--border)" }}>
            <div className="mb-3 inline-flex items-center justify-center w-10 h-10 rounded-lg font-bold" style={{ background: "rgba(139, 211, 160, 0.12)", color: "#8bd3a0" }}>
              03
            </div>
            <h3 className="text-lg font-semibold mb-2">Curiosity-driven build</h3>
            <p style={{ color: "var(--text-muted)" }}>
              I like experimenting with AI, workflows, and modern tools to build smarter products.
            </p>
          </div>
        </div>
      </section>
      <Focus />
      <Skills />
      <Contact />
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

  return (
    <SiteProvider>
      {isAdmin ? (
        <Messages onNavigateHome={() => navigate("/")} />
      ) : (
        <PortfolioMain />
      )}
    </SiteProvider>
  );
}
