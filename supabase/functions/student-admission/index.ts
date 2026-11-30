import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !serviceKey || !anonKey) return reply({ error: "Admission service is not configured." }, 503);

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return reply({ error: "Sign in as the library Owner to continue." }, 401);

  const verifier = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: caller, error: callerError } = await verifier.auth.getUser(token);
  if (callerError || !caller.user) return reply({ error: "Please sign in again." }, 401);

  // Authorization comes only from server-managed app_metadata, never user-editable user_metadata.
  const app = caller.user.app_metadata || {};
  const role = String(app.role || "").toLowerCase();
  const permissionSet = app.permissions;
  const canAddStudents = Array.isArray(permissionSet)
    ? permissionSet.includes("students.add") || permissionSet.includes("admissions.create")
    : Boolean(permissionSet && typeof permissionSet === "object" && (permissionSet["students.add"] === true || permissionSet["admissions.create"] === true));
  const ownerId = Deno.env.get("OWNER_AUTH_USER_ID");
  const isOwner = role === "owner" || role === "founder" || Boolean(ownerId && caller.user.id === ownerId);
  const isPermittedStaff = role === "staff" && canAddStudents;
  if (!isOwner && !isPermittedStaff) return reply({ error: "Only the Owner or Staff with Add Student permission can create admissions." }, 403);

  let body: { fullName?: unknown; mobile?: unknown; password?: unknown };
  try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const mobile = (typeof body.mobile === "string" ? body.mobile : "").replace(/[^0-9]/g, "");
  const ten = mobile.length === 12 && mobile.startsWith("91") ? mobile.slice(2) : mobile;
  const password = typeof body.password === "string" ? body.password : "";
  if (fullName.length < 2 || fullName.length > 120 || !/^[6-9][0-9]{9}$/.test(ten) || password.length < 10 || password.length > 128) {
    return reply({ error: "Name, valid Indian mobile number, or password does not meet requirements." }, 400);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const loginEmail = `student.${crypto.randomUUID()}@students.spidylibrary.in`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: loginEmail, password, email_confirm: true, user_metadata: { account_type: "student" }, app_metadata: { role: "student" },
  });
  if (createError || !created.user) return reply({ error: "Student login identity could not be created. Check password policy and try again." }, 400);

  const { data: records, error: recordError } = await admin.rpc("register_student_admission", {
    p_full_name: fullName, p_mobile_number: "+91" + ten,
    p_auth_user_id: created.user.id, p_auth_login_email: loginEmail,
  });

  if (recordError || !records?.[0]) {
    await admin.auth.admin.deleteUser(created.user.id);
    const message = recordError?.message || "";
    if (message.includes("MOBILE_ALREADY_REGISTERED") || message.includes("students_mobile_number_unique_normalized")) {
      return reply({ error: "This mobile number is already registered. One mobile number can have only one student account." }, 409);
    }
    if (message.includes("INVALID_MOBILE")) return reply({ error: "Enter a valid Indian mobile number." }, 400);
    return reply({ error: "Admission could not be saved. No student account was retained." }, 409);
  }

  return reply({
    studentId: records[0].student_id, fullName, mobileNumber: "+91" + ten,
    message: "Student account created. Give the Library ID and initial password directly to the student.",
  }, 201);
});
