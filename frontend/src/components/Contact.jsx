import React, { useState } from "react";
import { Globe, Briefcase, Mail, Send } from "lucide-react";
import { SITE } from "../data/site.js";
import Reveal from "./Reveal.jsx";

const ICONS = {
  GitHub: Globe,
  Github: Globe,
  LinkedIn: Briefcase,
  Linkedin: Briefcase,
  Mail,
};
const configuredApiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const API_URL = import.meta.env.PROD && /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApiUrl)
  ? ""
  : configuredApiUrl;

export default function Contact() {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [successName, setSuccessName] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => setFormState({ ...formState, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formState.name || !formState.email || !formState.message) {
      setError("Please fill in every field.");
      return;
    }

    setStatus("sending");
    try {
      const endpoint = API_URL ? `${API_URL}/api/contact` : "/api/contact";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Request failed");
      }

      const firstName = formState.name.trim().split(/\s+/)[0];
      setFormState({ name: "", email: "", message: "" });
      setSuccessName(firstName);
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err.message || "Couldn't reach the server. Is the backend running?");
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
          {status === "sent" ? (
            <div className="terminal-block">
              <span className="code-line tok-com">// message sent</span>
              <span className="code-line">
                <span className="tok-kw">status:</span> <span className="tok-str">"200 OK"</span>
              </span>
              <span className="code-line" style={{ marginTop: 10, color: "var(--text)" }}>
                Thanks, {successName} — I'll get back to you soon.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="field-label">name</label>
                <input
                  className="field-input"
                  placeholder="Jane Doe"
                  value={formState.name}
                  onChange={handleChange("name")}
                />
              </div>
              <div>
                <label className="field-label">email</label>
                <input
                  className="field-input"
                  type="email"
                  placeholder="jane@example.com"
                  value={formState.email}
                  onChange={handleChange("email")}
                />
              </div>
              <div>
                <label className="field-label">message</label>
                <textarea
                  className="field-input"
                  rows={5}
                  placeholder="Tell me about your project..."
                  value={formState.message}
                  onChange={handleChange("message")}
                />
              </div>
              {error && <span className="form-error mono">{error}</span>}
              <button type="submit" className="btn-primary self-start" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Send message"} <Send size={15} />
              </button>
            </form>
          )}
        </Reveal>

        <Reveal delay={100} className="md:col-span-2">
          <div className="terminal-block h-full">
            <span className="code-line tok-com">$ cat contact.json</span>
            <span className="code-line">{"{"}</span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">email:</span> <span className="tok-str">"{SITE.email}"</span>,
            </span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">location:</span> <span className="tok-str">"{SITE.location}"</span>,
            </span>
            <span className="code-line">
              &nbsp;&nbsp;<span className="tok-prop">status:</span> <span className="tok-str">"open to offers"</span>
            </span>
            <span className="code-line">{"}"}</span>
            <div className="flex items-center gap-5 mt-6 pt-5 border-t" style={{ borderColor: "var(--border)" }}>
              {SITE.socials.map((s) => {
                const Icon = ICONS[s.icon];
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
