interface Env { SPIDY_GATE_PASSWORD: string; SPIDY_SESSION_SECRET: string }
interface SessionPayload { exp: number; v: number }
const STUDENT_COOKIE = "spidy_student_session";
const GATE_COOKIE = "spidy_gate_session";
const encoder = new TextEncoder();
function b64url(bytes: Uint8Array): string { let binary = ""; for (const byte of bytes) binary += String.fromCharCode(byte); return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function fromB64url(value: string): Uint8Array { const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4); return Uint8Array.from(atob(padded), c => c.charCodeAt(0)); }
async function sign(value: string, secret: string): Promise<string> { const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)))); }
async function validSession(token: string | undefined, secret: string): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = await sign(parts[0], secret);
  if (expected.length !== parts[1].length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ parts[1].charCodeAt(i);
  if (diff !== 0) return false;
  try { const payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[0]))) as SessionPayload; return payload.v === 1 && Number.isFinite(payload.exp) && payload.exp > Date.now(); } catch { return false; }
}
function cookieValue(request: Request, name: string): string | undefined {
  return request.headers.get("Cookie")?.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="))?.slice(name.length + 1);
}
export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const url = new URL(request.url);
  const studentPath = url.pathname === "/student" || url.pathname.startsWith("/student/");
  const managementPath = url.pathname === "/owner" || url.pathname.startsWith("/owner/") || url.pathname === "/staff" || url.pathname.startsWith("/staff/");
  if (studentPath && await validSession(cookieValue(request, STUDENT_COOKIE), env.SPIDY_SESSION_SECRET)) return next();
  if (managementPath && await validSession(cookieValue(request, GATE_COOKIE), env.SPIDY_SESSION_SECRET)) return next();
  if (!studentPath && !managementPath) return next();
  const destination = studentPath ? "/login" : "/gate";
  return Response.redirect(new URL(destination + "?next=" + encodeURIComponent(url.pathname + url.search), url), 302);
};
