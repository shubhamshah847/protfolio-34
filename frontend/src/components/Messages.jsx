import React, { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Mail, MessageCircle, RefreshCw, Trash2, UserRound } from "lucide-react";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const API_URL = import.meta.env.PROD && /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApiUrl)
  ? ""
  : configuredApiUrl;

function formatDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const loadMessages = async () => {
    setStatus("loading");
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/message?limit=50`);
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not load messages.");
      setMessages(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || null);
      setStatus("ready");
    } catch (requestError) {
      setError(requestError.message || "Could not load messages.");
      setStatus("error");
    }
  };

  const deleteMessage = async (messageId) => {
    if (!window.confirm("Delete this message permanently?")) return;

    try {
      const response = await fetch(`${API_URL}/api/message/${encodeURIComponent(messageId)}`, { method: "DELETE" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not delete message.");
      setMessages((currentMessages) => currentMessages.filter((message) => message.id !== messageId));
      setPagination((currentPagination) => currentPagination
        ? { ...currentPagination, total: Math.max(currentPagination.total - 1, 0) }
        : currentPagination);
    } catch (requestError) {
      setError(requestError.message || "Could not delete message.");
      setStatus("error");
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  return (
    <main className="messages-page">
      <div className="messages-shell">
        <a className="messages-back" href="/">
          <ArrowLeft size={16} /> Back to portfolio
        </a>

        <header className="messages-header">
          <div>
            <div className="section-label mono"><span className="tab-dot" style={{ background: "var(--accent-blue)" }} /> inbox / messages</div>
            <h1>People who reached out<span className="title-mark">.</span></h1>
            <p>Recent conversations from your portfolio contact form.</p>
          </div>
          <button className="messages-refresh" type="button" onClick={loadMessages} disabled={status === "loading"} title="Refresh messages">
            <RefreshCw size={16} className={status === "loading" ? "spin" : ""} /> Refresh
          </button>
        </header>

        <div className="message-stats">
          <div className="message-stat"><MessageCircle size={19} /><strong>{pagination?.total ?? "--"}</strong><span>total messages</span></div>
          <div className="message-stat"><Mail size={19} /><strong>{messages.length ? "New" : "Quiet"}</strong><span>inbox status</span></div>
          <div className="message-stat"><CalendarDays size={19} /><strong>{messages[0] ? formatDate(messages[0].receivedAt).split(",")[0] : "--"}</strong><span>latest received</span></div>
        </div>

        {status === "error" && <div className="messages-state messages-error">{error}</div>}
        {status === "ready" && messages.length === 0 && (
          <div className="messages-state messages-empty">
            <MessageCircle size={32} />
            <h2>No messages yet</h2>
            <p>When someone uses the contact form, their message will appear here.</p>
          </div>
        )}
        {status === "loading" && <div className="messages-state">Loading your inbox...</div>}

        {status === "ready" && messages.length > 0 && (
          <section className="message-list" aria-label="Contact messages">
            {messages.map((message, index) => (
              <article className="message-card" key={message.id || `${message.email}-${message.receivedAt}`}>
                <div className="message-card-top">
                  <span className={`message-number tone-${index % 4}`}>0{index + 1}</span>
                  <span className="message-date"><CalendarDays size={14} /> {formatDate(message.receivedAt)}</span>
                </div>
                <div className="message-person"><span className="avatar"><UserRound size={18} /></span><div><h2>{message.name}</h2><a href={`mailto:${message.email}`}>{message.email}</a></div></div>
                <p className="message-copy">{message.message}</p>
                <div className="message-actions">
                  <a className="message-reply" href={`mailto:${message.email}?subject=Re: Your message from my portfolio`}><Mail size={15} /> Reply by email</a>
                  <button className="message-delete" type="button" onClick={() => deleteMessage(message.id)}><Trash2 size={15} /> Delete</button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
