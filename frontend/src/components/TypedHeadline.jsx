import React, { useEffect, useState } from "react";
import { useSite } from "../context/SiteContext.jsx";

export default function TypedHeadline() {
  const { site } = useSite();
  const name = site?.name || "Shubham";
  const full = `Hi, I'm ${name} \u{1F44B}`;
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
  }, [name]);

  useEffect(() => {
    if (count >= full.length) return;
    const t = setTimeout(() => setCount((c) => c + 1), 55);
    return () => clearTimeout(t);
  }, [count, full.length]);

  return (
    <span className="typed-headline">
      {full.slice(0, count)}
      <span className="typed-cursor">|</span>
    </span>
  );
}

