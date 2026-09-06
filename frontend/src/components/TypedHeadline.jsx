import React, { useEffect, useState } from "react";
import { SITE } from "../data/site.js";

export default function TypedHeadline() {
  const full = `Hi, I'm ${SITE.name} \u{1F44B}`;
  const [count, setCount] = useState(0);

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
