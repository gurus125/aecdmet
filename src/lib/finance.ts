/** Parsing and grouping for the Finance & Transparency page. */

export const SPEND_CATEGORIES = [
  { key: "students", label: "Cadets & students", color: "var(--series-1)" },
  { key: "campus", label: "College Day & campus", color: "var(--series-2)" },
  { key: "alumni", label: "Alumni & maritime community", color: "var(--series-3)" },
  { key: "admin", label: "Governance & compliance", color: "var(--series-4)" },
] as const;

export type Line = { label: string; amount: number; category: string; note: string };

/** "Label | 1,23,456.78 | category | note" → Line. Lines without a valid amount are skipped. */
export function parseLines(src?: string | null): Line[] {
  return (src ?? "")
    .split(/\r?\n/)
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p[0] && p[1])
    .map(([label, amt, category = "", note = ""]) => ({ label, amount: Number(amt.replace(/[₹,\s]/g, "")), category: category.toLowerCase(), note }))
    .filter((l) => Number.isFinite(l.amount));
}

export const sum = (lines: Line[]) => lines.reduce((a, l) => a + l.amount, 0);

/** Indian grouping, whole rupees unless paise are present: ₹8,06,138.73 */
export function inr(n: number, paise = false) {
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: paise ? 2 : 0, maximumFractionDigits: paise ? 2 : 0 })}`;
}

export function groupBy(lines: Line[]) {
  const map = new Map<string, Line[]>();
  for (const l of lines) map.set(l.category || "other", [...(map.get(l.category || "other") ?? []), l]);
  return map;
}
