import React from "react";
import { ArrowLeft } from "lucide-react";
import { useSite } from "../context/SiteContext.jsx";
import {
  DEFAULT_PRIVACY_POLICY,
  DEFAULT_TERMS_OF_SERVICE,
} from "../data/legalContent.js";

function renderInline(text, keyPrefix) {
  const tokens = String(text).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);

  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    const bold = token.match(/^\*\*(.+)\*\*$/);
    if (bold) return <strong key={key}>{bold[1]}</strong>;

    const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (/^https?:\/\//i.test(href) || /^mailto:/i.test(href)) {
        return (
          <a key={key} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        );
      }
      return label;
    }

    return token;
  });
}

function parseDocument(markdown) {
  const blocks = [];
  let paragraph = [];
  let list = [];
  let title = "";

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: "list", items: list });
      list = [];
    }
  };

  for (const line of String(markdown).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
    } else if (trimmed.startsWith("# ")) {
      flushParagraph();
      flushList();
      title = trimmed.slice(2);
    } else if (trimmed.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "heading", text: trimmed.slice(3) });
    } else if (trimmed.startsWith("- ")) {
      flushParagraph();
      list.push(trimmed.slice(2));
    } else {
      flushList();
      paragraph.push(trimmed);
    }
  }

  flushParagraph();
  flushList();
  return { title, blocks };
}

export default function LegalPage({ type }) {
  const { site } = useSite();
  const isPrivacy = type === "privacy";
  const title = isPrivacy ? "Privacy Policy" : "Terms of Service";
  const savedContent = isPrivacy ? site?.privacyPolicy : site?.termsOfService;
  const markdown =
    typeof savedContent === "string" && savedContent.trim()
      ? savedContent
      : isPrivacy
        ? DEFAULT_PRIVACY_POLICY
        : DEFAULT_TERMS_OF_SERVICE;
  const document = parseDocument(markdown);

  return (
    <main className="legal-page">
      <div className="legal-page-header">
        <a href="/" className="mono legal-back-link">
          <ArrowLeft size={14} /> Back to portfolio
        </a>
        <nav className="mono legal-page-nav" aria-label="Legal pages">
          <a href="/privacy-policy" aria-current={isPrivacy ? "page" : undefined}>
            Privacy Policy
          </a>
          <a href="/terms" aria-current={!isPrivacy ? "page" : undefined}>
            Terms of Service
          </a>
        </nav>
      </div>
      <article className="legal-document">
        <h1>{document.title || title}</h1>
        {document.blocks.map((block, index) => {
          if (block.type === "heading") {
            return <h2 key={`heading-${index}`}>{renderInline(block.text, `heading-${index}`)}</h2>;
          }
          if (block.type === "list") {
            return (
              <ul key={`list-${index}`}>
                {block.items.map((item, itemIndex) => (
                  <li key={`list-${index}-${itemIndex}`}>
                    {renderInline(item, `list-${index}-${itemIndex}`)}
                  </li>
                ))}
              </ul>
            );
          }
          return (
            <p key={`paragraph-${index}`}>
              {renderInline(block.text, `paragraph-${index}`)}
            </p>
          );
        })}
      </article>
    </main>
  );
}
