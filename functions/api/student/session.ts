interface Env {
  SPIDY_SESSION_SECRET: string;
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: string;
}
const encoder = new TextEncoder();
function b64url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sign(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value))));
}
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.SPIDY_SESSION_SECRET || !env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return Response.json({ error: "AUTH_NOT_CONFIGURED" }, { status: 503 });
  }
  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ") || authorization.length < 20) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const verify = await fetch(env.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, Authorization: authorization },
  });
  if (!verify.ok) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const payload = b64url(encoder.encode(JSON.stringify({ v: 1, exp: Date.now() + 60 * 60 * 1000 })));
  const token = payload + "." + await sign(payload, env.SPIDY_SESSION_SECRET);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "set-cookie": "spidy_student_session=" + token + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600",
      "cache-control": "no-store",
    },
  });
};
