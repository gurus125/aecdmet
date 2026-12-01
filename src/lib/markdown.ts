import { Marked } from "marked";

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#)/i;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Markdown → HTML for content written in the admin panel.
 * Raw HTML is dropped and only safe link/image URLs are kept, so output is safe to inject.
 */
const md = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html: ({ text }) => esc(text),
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      if (!SAFE_URL.test(href)) return text;
      const ext = /^https?:/i.test(href);
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ""}${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`;
    },
    image({ href, title, text }) {
      if (!SAFE_URL.test(href)) return "";
      return `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ""} loading="lazy" />`;
    },
  },
});

export function renderMarkdown(src?: string | null) {
  return md.parse(src ?? "", { async: false }) as string;
}

export function markdownToText(src?: string | null) {
  return renderMarkdown(src).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
