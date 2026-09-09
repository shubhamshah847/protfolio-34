import React, { useState } from "react";
import { Github, Linkedin, Mail, Send } from "lucide-react";
import Reveal from "./Reveal.jsx";
import { useSite } from "../context/SiteContext.jsx";

const ICONS = { Github, Linkedin, Mail };
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "");
const RESET_AFTER_MS = 60 * 1000;
const MIN_MESSAGE_LENGTH = 20;
const COOLDOWN_MS = 60 * 1000;

export default function Contact() {
  const { site } = useSite();
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(() => Number(window.localStorage.getItem("contact_cooldown_until") || 0));
  const [cooldownLeft, setCooldownLeft] = useState(0);

  React.useEffect(() => {
    const updateCooldown = () => {
      const remaining = Math.max(0, cooldownUntil - Date.now());
      setCooldownLeft(Math.ceil(remaining / 1000));
      if (remaining === 0) window.localStorage.removeItem("contact_cooldown_until");
    };
    updateCooldown();
    const timer = window.setInterval(updateCooldown, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const handleChange = (field) => (e) => setFormState({ ...formState, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (cooldownUntil > Date.now()) {
      setError(`Please wait ${Math.ceil((cooldownUntil - Date.now()) / 1000)} seconds before sending again.`);
      return;
    }

    if (!formState.name || !formState.email || !formState.message) {
      setError("Please fill in every field.");
      return;
    }
    if (formState.message.trim().length < MIN_MESSAGE_LENGTH) {
      setError(`Message must be at least ${MIN_MESSAGE_LENGTH} characters.`);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Request failed");
      }
      setStatus("saved");
      const nextCooldown = Date.now() + COOLDOWN_MS;
      window.localStorage.setItem("contact_cooldown_until", String(nextCooldown));
      setCooldownUntil(nextCooldown);
      window.setTimeout(() => {
        setFormState({ name: "", email: "", message: "" });
        setStatus("idle");
      }, RESET_AFTER_MS);
    } catch (err) {
      setStatus("error");
      setError(err.message || "Couldn't save the message. Please try again.");
    }
  };

  return (
    <section id="contact" className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <Reveal>
        <div className="section-label mono">
          <span className="tab-dot" style={{ background: "#ffd166" }} /> 04 — contact
        </div>
        <h2 className="font-bold text-2xl mb-3">Let's work together</h2>
        <p style={{ color: "var(--text-muted)", maxWidth: 480 }}>
          Have an internship, project, or hackathon idea in mind? My inbox is open.
        </p>
      </Reveal>

      <div className="grid md:grid-cols-5 gap-10 mt-10">
        <Reveal className="md:col-span-3">
          {status === "saved" ? (
            <div className="contact-success">
              <strong>Message saved.</strong>
              <p>Thanks, {formState.name.split(" ")[0]}. Your note is now in my inbox and I&apos;ll get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="field-label">Name</label>
                <input
                  className="field-input"
                  placeholder="Shubham"
                  value={formState.name}
                  onChange={handleChange("name")}
                />
              </div>
              <div>
                <label className="field-label">Email</label>
                <input
                  className="field-input"
                  type="email"
                  placeholder="shubham@email.com"
                  value={formState.email}
                  onChange={handleChange("email")}
                />
              </div>
              <div>
                <label className="field-label">Message</label>
                <textarea
                  className="field-input"
                  rows={5}
                  minLength={MIN_MESSAGE_LENGTH}
                  placeholder="Tell me about your project..."
                  value={formState.message}
                  onChange={handleChange("message")}
                />
              </div>
              {error && <span className="form-error mono">{error}</span>}
              <button type="submit" className="btn-primary self-start" disabled={status === "sending" || cooldownLeft > 0}>
                {status === "sending" ? "Saving..." : cooldownLeft > 0 ? `Wait ${cooldownLeft}s` : "Save message"} <Send size={15} />
              </button>
            </form>
          )}
        </Reveal>

        <Reveal delay={100} className="md:col-span-2">
          <div className="contact-details h-full">
            <p className="contact-details-title">Let&apos;s talk</p>
            <p>{site?.location || "Bengaluru, India"}</p>
            <a href={`mailto:${site?.email || "shubhamshah.business05@gmail.com"}`}>
              {site?.email || "shubhamshah.business05@gmail.com"}
            </a>
            <div className="flex items-center gap-5 mt-6 pt-5 border-t" style={{ borderColor: "var(--border)" }}>
              {(Array.isArray(site?.socials) ? site.socials : []).map((s) => {
                const Icon = ICONS[s.icon] || Mail;
                return (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={s.label}>
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
