import React, { useCallback } from "react";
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

const SECTION_IDS = TABS.map((t) => t.id);

export default function App() {
  if (window.location.pathname === "/messages") {
    return <Messages />;
  }

  const active = useActiveSection(SECTION_IDS);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="relative">
      <div className="bg-grid" />
      <div className="bg-glow" />
      <div className="bg-glow-2" />

      <Navbar active={active} onNavigate={scrollTo} />
      <Hero onNavigate={scrollTo} />
      <About />
      <Projects />
      <PhotoGallery />
      <Skills />
      <Contact />
      <Footer />
    </div>
  );
}
