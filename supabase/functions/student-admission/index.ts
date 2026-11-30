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

  let body: { fullName?: unknown; mobile?: unknown; password?: unknown; planId?: unknown; startDate?: unknown; seatId?: unknown; shiftId?: unknown; paymentAmount?: unknown; paymentMethod?: unknown };
  try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const mobile = (typeof body.mobile === "string" ? body.mobile : "").replace(/[^0-9]/g, "");
  const ten = mobile.length === 12 && mobile.startsWith("91") ? mobile.slice(2) : mobile;
  const password = typeof body.password === "string" ? body.password : "";
  const planId = typeof body.planId === "string" && body.planId ? body.planId : null;
  const startDate = typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ? body.startDate : new Date().toISOString().slice(0,10);
  const seatId = typeof body.seatId === "string" && body.seatId ? body.seatId : null;
  const shiftId = typeof body.shiftId === "string" && body.shiftId ? body.shiftId : null;
  const paymentAmount = Number(body.paymentAmount || 0);
  const paymentMethod = typeof body.paymentMethod === "string" ? body.paymentMethod.toLowerCase().replace(/\s+/g, "_") : null;
  if (!Number.isFinite(paymentAmount) || paymentAmount < 0 || paymentAmount > 10000000) return reply({ error: "Invalid initial payment amount." }, 400);
  if (paymentAmount > 0 && !paymentMethod) return reply({ error: "Select a payment method for the initial payment." }, 400);
  if (fullName.length < 2 || fullName.length > 120 || !/^[6-9][0-9]{9}$/.test(ten) || password.length < 10 || password.length > 128) {
    return reply({ error: "Name, valid Indian mobile number, or password does not meet requirements." }, 400);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const loginEmail = `student.${crypto.randomUUID()}@students.spidylibrary.in`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: loginEmail, password, email_confirm: true, user_metadata: { account_type: "student" }, app_metadata: { role: "student" },
  });
  if (createError || !created.user) return reply({ error: "Student login identity could not be created. Check password policy and try again." }, 400);

  const { data: records, error: recordError } = await admin.rpc("register_student_admission_full", {
    p_full_name: fullName, p_mobile_number: "+91" + ten,
    p_auth_user_id: created.user.id, p_auth_login_email: loginEmail,
    p_plan_id: planId, p_start_date: startDate, p_seat_id: seatId, p_shift_id: shiftId,
    p_payment_amount: paymentAmount, p_payment_method: paymentMethod,
  });

  if (recordError || !records?.[0]) {
    await admin.auth.admin.deleteUser(created.user.id);
    const message = recordError?.message || "";
    if (message.includes("MOBILE_ALREADY_REGISTERED") || message.includes("students_mobile_number_unique_normalized")) {
      return reply({ error: "This mobile number is already registered. One mobile number can have only one student account." }, 409);
    }
    if (message.includes("INVALID_MOBILE")) return reply({ error: "Enter a valid Indian mobile number." }, 400);
    if (message.includes("PLAN_NOT_FOUND")) return reply({ error: "Selected membership plan is not available." }, 400);
    if (message.includes("SEAT_ALREADY_ASSIGNED") || message.includes("SEAT_NOT_AVAILABLE") || message.includes("SHIFT_NOT_AVAILABLE")) return reply({ error: "Selected seat or shift is not available." }, 409);
    if (message.includes("PAYMENT_REQUIRES_PLAN_AND_METHOD")) return reply({ error: "Initial payment requires a membership plan and payment method." }, 400);
    return reply({ error: "Admission could not be saved. No student account was retained." }, 409);
  }

  return reply({
    studentId: records[0].student_id, studentUuid: records[0].student_uuid, membershipId: records[0].membership_uuid, seatAssignmentId: records[0].seat_assignment_uuid, paymentId: records[0].payment_uuid, fullName, mobileNumber: "+91" + ten,
    message: "Student account created. Give the Library ID and initial password directly to the student.",
  }, 201);
});
