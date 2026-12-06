import React, { useEffect, useState } from "react";
import { useSite } from "../context/SiteContext.jsx";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export default function TypedHeadline() {
  const { site } = useSite();
  const name = site?.name || "Shubham";
  const full = `Hi, I'm ${name}`;
  const [count, setCount] = useState(() => (prefersReducedMotion() ? full.length : 0));

  useEffect(() => {
    setCount(prefersReducedMotion() ? full.length : 0);
  }, [full]);

  useEffect(() => {
    if (count >= full.length) return;
    const t = setTimeout(() => setCount((c) => c + 1), 52);
    return () => clearTimeout(t);
  }, [count, full.length]);

  const chars = Array.from(full.slice(0, count));

  return (
    <span className="typed-headline">
      {chars.map((ch, idx) => (
        <span key={`${idx}-${ch}`} className="typed-char">
          {ch}
        </span>
      ))}
      <span className="typed-cursor" aria-hidden="true">|</span>
    </span>
  );
}
