import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function normalizeIndianMobile(value: string): { e164: string; ten: string } | null {
  const digits = value.replace(/\D/g, "");
  const ten = digits.length === 10 ? digits : digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : "";
  if (!/^[6-9]\d{9}$/.test(ten)) return null;
  return { e164: "+91" + ten, ten };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !serviceKey || !anonKey) return json({ error: "Login service is not configured" }, 503);

  let body: { mobile?: unknown; studentId?: unknown; password?: unknown };
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }

  const mobileInput = typeof body.mobile === "string" ? body.mobile : "";
  const password = typeof body.password === "string" ? body.password : "";
  const studentId = typeof body.studentId === "string" ? body.studentId.trim().toUpperCase() : "";
  const mobile = normalizeIndianMobile(mobileInput);

  if (!mobile || password.length < 1 || password.length > 256 || studentId.length > 32) {
    return json({ error: "Mobile number or password is incorrect." }, 400);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

  // Match canonical +91 format and legacy 10-digit records without exposing student rows.
  const { data: matches, error: lookupError } = await admin
    .from("students")
    .select("id, student_id, auth_user_id, auth_login_email, account_status, shared_mobile_exception")
    .in("mobile_number", [mobile.e164, mobile.ten])
    .eq("account_status", "active")
    .limit(3);

  if (lookupError) return json({ error: "Login service temporarily unavailable." }, 503);
  if (!matches || matches.length === 0) return json({ error: "Mobile number or password is incorrect." }, 401);

  if (matches.length > 1) {
    if (!studentId) return json({ error: "This number is shared. Enter your Library ID to continue.", needsStudentId: true }, 409);
    const selected = matches.filter((row) => row.student_id.toUpperCase() === studentId);
    if (selected.length !== 1 || matches.some((row) => row.shared_mobile_exception !== true)) {
      return json({ error: "Mobile number, Library ID or password is incorrect." }, 401);
    }
    const row = selected[0];
    if (row.auth_user_id) await admin.auth.admin.updateUserById(row.auth_user_id, { app_metadata: { role: "student" } });
    if (!row.auth_login_email) return json({ error: "Account setup is incomplete. Please contact the library." }, 403);
    const { data, error } = await auth.auth.signInWithPassword({ email: row.auth_login_email, password });
    if (error || !data.session || !data.user) return json({ error: "Mobile number, Library ID or password is incorrect." }, 401);
    return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token, expires_in: data.session.expires_in });
  }

  const row = matches[0];
  if (row.auth_user_id) await admin.auth.admin.updateUserById(row.auth_user_id, { app_metadata: { role: "student" } });
  if (studentId && row.student_id.toUpperCase() !== studentId) {
    return json({ error: "Mobile number or password is incorrect." }, 401);
  }
  if (!row.auth_login_email) return json({ error: "Account setup is incomplete. Please contact the library." }, 403);
  const { data, error } = await auth.auth.signInWithPassword({ email: row.auth_login_email, password });
  if (error || !data.session || !data.user) return json({ error: "Mobile number or password is incorrect." }, 401);
  return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token, expires_in: data.session.expires_in });
});
