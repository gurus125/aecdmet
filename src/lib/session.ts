// Edge-safe session helpers (used by middleware and server code).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "aec_admin";
export const MEMBER_COOKIE = "aec_member";
const MAX_AGE = 60 * 60 * 12; // 12 hours
export const MEMBER_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (16+ chars) in production");
    return new TextEncoder().encode("dev-only-insecure-secret-change-me");
  }
  return new TextEncoder().encode(s);
}

export type Kind = "admin" | "member";
export type Session = { sub: string; email: string; name: string };

export async function signSession(s: Session, kind: Kind = "admin") {
  return new SignJWT({ email: s.email, name: s.name, kind })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.sub)
    .setIssuedAt()
    .setExpirationTime(`${kind === "member" ? MEMBER_MAX_AGE : MAX_AGE}s`)
    .sign(key());
}

/** Verifies a token and that it was issued for the expected kind (a member token is never an admin token). */
export async function verifySession(token?: string | null, kind: Kind = "admin"): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.kind !== kind) return null;
    return { sub: String(payload.sub), email: String(payload.email), name: String(payload.name) };
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = MAX_AGE;
