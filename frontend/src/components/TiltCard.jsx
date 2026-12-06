import React, { useRef, useState } from "react";

export default function TiltCard({ children, className = "", style = {}, maxTilt = 4 }) {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 50, y: 50, rx: 0, ry: 0, active: false });

  const handleMouseMove = (e) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    const rx = ((py - 50) / 50) * -maxTilt;
    const ry = ((px - 50) / 50) * maxTilt;
    setCoords({ x: px, y: py, rx, ry, active: true });
  };

  const handleMouseLeave = () => {
    setCoords((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-card ${className}`}
      style={{
        ...style,
        "--spot-x": `${coords.x}%`,
        "--spot-y": `${coords.y}%`,
        transform: coords.active
          ? `perspective(900px) rotateX(${coords.rx.toFixed(2)}deg) rotateY(${coords.ry.toFixed(2)}deg) translateY(-3px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      }}
    >
      {children}
    </div>
  );
}
