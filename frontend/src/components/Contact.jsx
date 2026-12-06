import React, { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, MapPin, Send, Sparkles } from "lucide-react";
import Reveal from "./Reveal.jsx";
import TiltCard from "./TiltCard.jsx";
import { API_URL, useSite } from "../context/SiteContext.jsx";

const ICONS = { Github, Linkedin, Mail };
const COOLDOWN_STORAGE_KEY = "contact_cooldown_until";
const RESET_AFTER_MS = 60 * 1000;
const MIN_MESSAGE_LENGTH = 20;
const COOLDOWN_MS = 60 * 1000;

const TOPIC_PROMPTS = [
  { label: "Internship", starter: "Hi Shubham, I'd love to discuss an internship opportunity with you. " },
  { label: "Project", starter: "Hi Shubham, I have a project idea we could build together: " },
  { label: "Hackathon", starter: "Hey Shubham! Looking for a teammate for an upcoming hackathon — " },
];

function readCooldown() {
  try {
    return Number(window.localStorage.getItem(COOLDOWN_STORAGE_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function writeCooldown(value) {
  try {
    if (value) {
      window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(value));
    } else {
      window.localStorage.removeItem(COOLDOWN_STORAGE_KEY);
    }
  } catch {}
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function Contact() {
  const { site } = useSite();
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [savedSenderName, setSavedSenderName] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(readCooldown);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);

  const contactEmail = site?.email || "shubhamshah.business05@gmail.com";
  const socials = Array.isArray(site?.socials) ? site.socials : [];

  useEffect(() => {
    const updateCooldown = () => {
      const remaining = Math.max(0, cooldownUntil - Date.now());
      setCooldownLeft(Math.ceil(remaining / 1000));
      if (remaining === 0) writeCooldown(0);
    };
    updateCooldown();
    const timer = window.setInterval(updateCooldown, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  useEffect(() => {
    if (status !== "saved") return undefined;
    const timer = window.setTimeout(() => {
      setFormState({ name: "", email: "", message: "" });
      setSavedSenderName("");
      setStatus("idle");
    }, RESET_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  const handleChange = (field) => (e) => {
    if (error) setError("");
    setFormState((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const applyTopicStarter = (starter) => {
    if (error) setError("");
    setFormState((prev) => ({
      ...prev,
      message: prev.message.trim() ? prev.message : starter,
    }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1800);
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (cooldownUntil > Date.now()) {
      setError(`Please wait ${Math.ceil((cooldownUntil - Date.now()) / 1000)} seconds before sending again.`);
      return;
    }

    const name = formState.name.trim();
    const email = formState.email.trim();
    const message = formState.message.trim();

    if (!name || !email || !message) {
      setError("Please fill in every field.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.length < MIN_MESSAGE_LENGTH) {
      setError(`Message must be at least ${MIN_MESSAGE_LENGTH} characters.`);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Request failed");
      }
      setSavedSenderName(name.split(" ")[0]);
      setStatus("saved");
      const nextCooldown = Date.now() + COOLDOWN_MS;
      writeCooldown(nextCooldown);
      setCooldownUntil(nextCooldown);
    } catch (err) {
      setStatus("error");
      setError(err.message || "Couldn't save the message. Please try again.");
    }
  };

  const trimmedLen = formState.message.trim().length;

  return (
    <section
      id="contact"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t scroll-mt-20"
      style={{ borderColor: "var(--border)" }}
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="section-label mono">
              <span className="tab-dot" style={{ background: "var(--accent)" }} /> 07 — contact
            </div>
            <h2 className="font-bold text-3xl sm:text-4xl tracking-tight">
              Let&apos;s work <span className="underline decoration-2 underline-offset-8">together.</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
              Have an internship, project, or hackathon idea in mind? Drop a note directly into my inbox.
            </p>
          </div>

          <span className="nav-status mono self-start md:self-auto">
            <span className="nav-status-dot" /> Inbox open
          </span>
        </div>
      </Reveal>

      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Bento Contact Form */}
        <Reveal className="lg:col-span-7 flex">
          <TiltCard maxTilt={1.6} className="contact-bento-card w-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b" style={{ borderColor: "var(--border)" }}>
              <span className="mono text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                DIRECT NOTE // INBOX
              </span>
              <span
                className="mono text-[11px]"
                style={{ color: trimmedLen >= MIN_MESSAGE_LENGTH ? "var(--accent-green)" : "var(--text-muted)" }}
              >
                {trimmedLen} / {MIN_MESSAGE_LENGTH}+ chars
              </span>
            </div>

            {status === "saved" ? (
              <div className="contact-saved-state my-auto py-8">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-zinc-900 text-white mb-4">
                  <Check size={20} />
                </div>
                <h3 className="text-xl font-bold" style={{ color: "var(--text)" }}>
                  Message delivered.
                </h3>
                <p className="text-sm mt-2 max-w-md" style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
                  Thanks, {savedSenderName || "friend"}. Your note is saved in my inbox and I&apos;ll get back to you soon.
                </p>
                {cooldownLeft > 0 && (
                  <p className="mono text-xs mt-4" style={{ color: "var(--text-muted)" }}>
                    Ready for another note in {cooldownLeft}s
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5 flex-1" noValidate>
                {/* Quick Topic Starters */}
                <div>
                  <span className="mono text-[10.5px] uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>
                    Quick starter
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TOPIC_PROMPTS.map((topic) => (
                      <button
                        key={topic.label}
                        type="button"
                        onClick={() => applyTopicStarter(topic.starter)}
                        className="contact-topic-pill mono"
                      >
                        <Sparkles size={11} /> {topic.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="field-label" htmlFor="contact-name">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      className="field-input"
                      placeholder="Your name"
                      value={formState.name}
                      onChange={handleChange("name")}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="contact-email">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      className="field-input"
                      type="email"
                      placeholder="you@domain.com"
                      value={formState.email}
                      onChange={handleChange("email")}
                    />
                  </div>
                </div>

                <div className="flex-1 flex flex-col">
                  <label className="field-label" htmlFor="contact-message">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    className="field-input flex-1"
                    rows={5}
                    minLength={MIN_MESSAGE_LENGTH}
                    placeholder="Tell me about your project, timeline, or idea..."
                    value={formState.message}
                    onChange={handleChange("message")}
                  />
                </div>

                {error && <span className="form-error mono">{error}</span>}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Replies usually within 24h
                  </span>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={status === "sending" || cooldownLeft > 0}
                  >
                    {status === "sending"
                      ? "Sending..."
                      : cooldownLeft > 0
                      ? `Wait ${cooldownLeft}s`
                      : "Send message"}
                    <Send size={15} />
                  </button>
                </div>
              </form>
            )}
          </TiltCard>
        </Reveal>

        {/* Right: Dark Contact Card + Social Links Bento */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <Reveal delay={90}>
            <TiltCard maxTilt={2.2} className="about-goal-dark">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="mono text-[10.5px] uppercase tracking-widest text-zinc-400">
                  LET&apos;S TALK
                </span>
                <span className="inline-flex items-center gap-1.5 mono text-[10px] text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Available
                </span>
              </div>

              <p className="text-lg font-semibold text-white leading-snug">
                Open for software engineering internships, freelance builds &amp; hackathons.
              </p>

              <div className="flex items-center gap-2 text-xs text-zinc-400 mono mt-4">
                <MapPin size={13} />
                <span>{site?.location || "Bengaluru, India"}</span>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3 flex-wrap">
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-sm font-medium text-white hover:underline truncate"
                >
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs text-zinc-200 mono transition shrink-0"
                >
                  {emailCopied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {emailCopied ? "Copied" : "Copy"}
                </button>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={150} className="flex-1 flex">
            <TiltCard maxTilt={2.2} className="contact-bento-card w-full flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 pb-3.5 mb-3 border-b" style={{ borderColor: "var(--border)" }}>
                <span className="mono text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  ELSEWHERE // LINKS
                </span>
                <span className="mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {String(socials.length).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {socials.map((s) => {
                  const Icon = ICONS[s.icon] || Mail;
                  return (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="contact-social-row"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="about-spec-icon !mt-0">
                          <Icon size={14} />
                        </span>
                        <span className="text-sm font-medium" style={{ color: "var(--text)" }}>
                          {s.label}
                        </span>
                      </span>
                      <ArrowUpRight size={15} className="contact-social-arrow" />
                    </a>
                  );
                })}
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
