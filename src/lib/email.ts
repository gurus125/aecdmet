import "server-only";
import { getSettings } from "./settings";
import { renderMarkdown } from "./markdown";

/**
 * Email via Resend (https://resend.com). Set RESEND_API_KEY and EMAIL_FROM to enable.
 * When not configured every send is a no-op that logs, so the site keeps working.
 */
export const emailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
const API = () => process.env.RESEND_API_BASE || "https://api.resend.com";

export type Mail = { to: string | string[]; subject: string; html: string; replyTo?: string };

export const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function layout(title: string, bodyHtml: string, footer = "") {
  return `<!doctype html><html><body style="margin:0;background:#f7f8fa;font-family:Arial,Helvetica,sans-serif;color:#182b3a">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f8fa;padding:24px 0"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #dfe4ea">
<tr><td style="background:#102a43;padding:22px 28px;border-bottom:2px solid #c6a15b">
<span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#ffffff">AEC<span style="color:#c6a15b">&middot;</span>DMET</span>
<div style="font-size:10px;letter-spacing:2px;color:#c9d2dc;text-transform:uppercase;margin-top:4px">Association of Ex-Cadets of DMET Kolkata</div></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:24px;color:#102a43;margin:0 0 16px">${escapeHtml(title)}</h1>
${bodyHtml}</td></tr>
<tr><td style="padding:18px 28px;background:#f7f8fa;font-size:12px;color:#6b7c8c">${footer || "Association of Ex-Cadets of DMET Kolkata"}</td></tr>
</table></td></tr></table></body></html>`;
}

export function button(href: string, label: string) {
  return `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="background:#c6a15b;color:#102a43;text-decoration:none;padding:12px 22px;font-weight:bold;font-size:13px;letter-spacing:1px;text-transform:uppercase;display:inline-block">${escapeHtml(label)}</a></p>`;
}

export function table(rows: [string, string][]) {
  return `<table cellpadding="6" style="border-collapse:collapse;font-size:14px">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="color:#6b7c8c;vertical-align:top;padding-right:16px">${escapeHtml(k)}</td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;
}

export const mdToEmailHtml = (md: string) =>
  renderMarkdown(md).replace(/<a /g, '<a style="color:#85642a" ').replace(/<img /g, '<img style="max-width:100%;height:auto" ');

export async function sendEmail(m: Mail): Promise<boolean> {
  const to = (Array.isArray(m.to) ? m.to : [m.to]).filter(Boolean);
  if (!to.length) return false;
  if (!emailConfigured()) {
    console.log(`[email] not configured — skipped "${m.subject}" to ${to.join(", ")}`);
    return false;
  }
  try {
    const r = await fetch(`${API()}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject: m.subject, html: m.html, reply_to: m.replyTo }),
    });
    if (!r.ok) console.error("[email] send failed", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("[email] send failed", (e as Error).message);
    return false;
  }
}

/** Sends one email per recipient in batches of 100. Returns how many were accepted. */
export async function sendBatch(mails: Mail[]): Promise<number> {
  if (!emailConfigured()) {
    console.log(`[email] not configured — skipped batch of ${mails.length}`);
    return 0;
  }
  let ok = 0;
  for (let i = 0; i < mails.length; i += 100) {
    const chunk = mails.slice(i, i + 100);
    try {
      const r = await fetch(`${API()}/emails/batch`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(chunk.map((m) => ({ from: process.env.EMAIL_FROM, to: m.to, subject: m.subject, html: m.html, reply_to: m.replyTo }))),
      });
      if (r.ok) ok += chunk.length;
      else console.error("[email] batch failed", r.status, await r.text());
    } catch (e) {
      console.error("[email] batch failed", (e as Error).message);
    }
  }
  return ok;
}

/** Who receives admin notifications: Settings → Email & notifications, else the contact email, else ADMIN_EMAIL. */
export async function adminRecipients() {
  const s = await getSettings();
  const list = (s.notifications.notifyEmails || s.contact.email || process.env.ADMIN_EMAIL || "")
    .split(/[,;\s]+/)
    .map((x) => x.trim())
    .filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
  return [...new Set(list)];
}

export async function notifyAdmins(subject: string, title: string, bodyHtml: string, replyTo?: string) {
  const to = await adminRecipients();
  if (!to.length) return false;
  return sendEmail({ to, subject, html: layout(title, bodyHtml), replyTo });
}
