import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

const resources: Record<string, { table: string; columns: string[]; read: string[]; staffPermission: string }> = {
  students: { table: "students", columns: ["full_name","mobile_number","account_status"], read: ["id","student_id","full_name","mobile_number","account_status","created_at"], staffPermission: "students.view" },
  plans: { table: "membership_plans", columns: ["name","duration_months","fee","is_public","is_active","sort_order"], read: ["id","name","duration_months","fee","is_public","is_active","sort_order"], staffPermission: "memberships.view" },
  memberships: { table: "memberships", columns: ["student_id","plan_id","plan_name","duration_months","start_date","expiry_date","fee_amount","status","notes"], read: ["id","student_id","plan_id","plan_name","duration_months","start_date","expiry_date","fee_amount","status","created_at"], staffPermission: "memberships.view" },
  shifts: { table: "library_shifts", columns: ["name","start_time","end_time","is_active","sort_order"], read: ["id","name","start_time","end_time","is_active","sort_order"], staffPermission: "seats.view" },
  seats: { table: "library_seats", columns: ["seat_number","is_active","notes"], read: ["id","seat_number","is_active","notes"], staffPermission: "seats.view" },
  assignments: { table: "seat_assignments", columns: ["student_id","seat_id","shift_id","start_date","end_date","status"], read: ["id","student_id","seat_id","shift_id","start_date","end_date","status"], staffPermission: "seats.view" },
  attendance: { table: "attendance_records", columns: ["student_id","shift_id","attendance_date","status","note"], read: ["id","student_id","shift_id","attendance_date","status","note","marked_by","created_at"], staffPermission: "attendance.view" },
  payments: { table: "payments", columns: ["student_id","amount","payment_method","payment_status","paid_at","reference_number","note"], read: ["id","receipt_number","student_id","amount","payment_method","payment_status","paid_at","reference_number","note","recorded_by"], staffPermission: "payments.view" },
  notices: { table: "library_notices", columns: ["title","body","audience","status","publish_at","expires_at"], read: ["id","title","body","audience","status","publish_at","expires_at","created_at"], staffPermission: "notices.view" },
  tickets: { table: "support_tickets", columns: ["student_id","category","title","description","status","assigned_to"], read: ["id","ticket_number","student_id","created_by","category","title","description","status","assigned_to","created_at","updated_at"], staffPermission: "support.view" },
  staff: { table: "staff_profiles", columns: ["full_name","mobile_number","status","permissions"], read: ["user_id","full_name","mobile_number","status","permissions","created_at"], staffPermission: "staff.view" },
  settings: { table: "library_settings", columns: ["library_name","address","phone","whatsapp","email","maps_url","opening_time","closing_time","timezone","currency","settings"], read: ["id","library_name","address","phone","whatsapp","email","maps_url","opening_time","closing_time","timezone","currency","settings"], staffPermission: "settings.view" },
  documents: { table: "student_documents", columns: ["student_id","document_type","storage_path","original_filename","content_type","file_size_bytes"], read: ["id","student_id","document_type","original_filename","content_type","file_size_bytes","created_at"], staffPermission: "students.view" },
  notifications: { table: "user_notifications", columns: ["recipient_user_id","title","body","category"], read: ["id","recipient_user_id","title","body","category","read_at","created_at"], staffPermission: "notifications.view" },
  preferences: { table: "student_preferences", columns: ["student_id","theme","language","preferences"], read: ["student_id","theme","language","preferences","updated_at"], staffPermission: "students.view" },
  audit: { table: "audit_logs", columns: [], read: ["id","actor_user_id","actor_role","action","entity_type","entity_id","details","created_at"], staffPermission: "audit.view" },
};

const studentReadable = new Set(["students","memberships","assignments","attendance","payments","notices","tickets","documents","notifications","preferences"]);
const studentColumns: Record<string,string[]> = {
  students:["id","student_id","full_name","account_status"],
  memberships:["id","plan_name","duration_months","start_date","expiry_date","fee_amount","status"],
  assignments:["id","seat_id","shift_id","start_date","end_date","status"],
  attendance:["id","shift_id","attendance_date","status","note"],
  payments:["id","receipt_number","amount","payment_method","payment_status","paid_at"],
  notices:["id","title","body","publish_at","expires_at"],
  tickets:["id","ticket_number","category","title","description","status","created_at","updated_at"],
  documents:["id","document_type","original_filename","content_type","file_size_bytes","created_at"],
  notifications:["id","title","body","category","read_at","created_at"],
  preferences:["student_id","theme","language","preferences","updated_at"]
};

function hasPermission(app: Record<string,unknown>, permission: string) {
  const p = app.permissions;
  return Array.isArray(p) ? p.includes(permission) :
    !!p && typeof p === "object" && ((p as Record<string,unknown>)[permission] === true);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" },405);
  const url=Deno.env.get("SUPABASE_URL"), anon=Deno.env.get("SUPABASE_ANON_KEY"), service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service) return json({error:"Library API is not configured"},503);
  const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token) return json({error:"Sign in required"},401);
  const verifier=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:auth,error:authError}=await verifier.auth.getUser(token);
  if(authError||!auth.user) return json({error:"Session expired. Please sign in again."},401);
  let input: {resource?:string;action?:string;data?:Record<string,unknown>;id?:string;limit?:number;filters?:Record<string,string>};
  try{input=await req.json()}catch{return json({error:"Invalid JSON body"},400)}
  const resource=String(input.resource||""), action=String(input.action||"list"), cfg=resources[resource];
  if(!cfg||!["list","create","update"].includes(action)) return json({error:"Unsupported resource or action"},400);
  const user=auth.user, app=user.app_metadata||{}, role=String(app.role||"").toLowerCase(), isOwner=role==="owner"||role==="founder", isStaff=role==="staff";
  const studentMode=app.role==="student"||app.account_type==="student";
  if(!isOwner&&!isStaff&&!studentMode) return json({error:"Workspace role is not authorized"},403);
  if(studentMode && (!studentReadable.has(resource)||!(action==="list"||(resource==="tickets"&&action==="create")||(resource==="preferences"&&action==="update")))) return json({error:"Students can only access their own permitted records"},403);
  const requiredPermission=action==="list"?cfg.staffPermission:cfg.staffPermission.replace(".view",action==="create"?".add":".edit");
  if(isStaff && !isOwner && !hasPermission(app,requiredPermission)) return json({error:"Your account does not have permission for this action"},403);
  if(resource==="staff"||resource==="settings"||(resource==="plans"&&action!=="list")) {
    if(!isOwner) return json({error:"Owner permission required"},403);
  }
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  let studentRecordId:string|null=null;
  if(isStaff){const {data:staff}=await admin.from("staff_profiles").select("status").eq("user_id",user.id).maybeSingle();if(!staff||staff.status!=="active")return json({error:"Staff access is disabled"},403);}
  if(studentMode){const {data:student}=await admin.from("students").select("id,account_status").eq("auth_user_id",user.id).maybeSingle();if(!student||student.account_status!=="active")return json({error:"Student account is not active"},403);studentRecordId=student.id;}
  let q=admin.from(cfg.table).select((studentMode?studentColumns[resource]:cfg.read).join(","));
  if(studentMode){
    if(resource==="students") q=q.eq("auth_user_id",user.id);
    else if(resource==="notices") q=q.eq("status","published").in("audience",["all","students"]);
    else if(resource==="notifications") q=q.eq("recipient_user_id",user.id);
    else {
      if(!studentRecordId) return json({error:"Student profile not found"},404);
      q=q.eq("student_id",studentRecordId);
    }
  }
  if(action==="list"){
    for(const [key,value] of Object.entries(input.filters||{})){
      if(!cfg.read.includes(key)||typeof value!=="string") continue;
      q=q.eq(key,value);
    }
    if(cfg.read.includes("created_at")) q=q.order("created_at",{ascending:false,nullsFirst:false});
    const {data,error}=await q.limit(Math.min(Math.max(Number(input.limit)||100,1),250));
    if(error) return json({error:"Database read failed"},500);
    return json({data:data||[]});
  }
  const payload:Record<string,unknown>={};
  for(const col of cfg.columns) if(input.data && Object.hasOwn(input.data,col)) payload[col]=input.data[col];
  if(!Object.keys(payload).length) return json({error:"No valid fields provided"},400);
  if(action==="create"){
    if(["students","staff"].includes(resource)) return json({error:"Use the dedicated secure account workflow"},403);
    if(["attendance","payments","notices","tickets"].includes(resource)) payload[resource==="attendance"?"marked_by":resource==="payments"?"recorded_by":"created_by"]=user.id;
    if(studentMode && resource==="tickets"){const {data:student}=await admin.from("students").select("id").eq("auth_user_id",user.id).maybeSingle();if(!student)return json({error:"Student profile not found"},404);payload.student_id=student.id;payload.status="open";delete payload.assigned_to;}
    const {data,error}=await admin.from(cfg.table).insert(payload).select(cfg.read.join(",")).single();
    if(error) return json({error:error.code==="23505"?"This record already exists.":"Could not save this record."},409);
    await admin.from("audit_logs").insert({actor_user_id:user.id,actor_role:role,action:"create",entity_type:resource,entity_id:String((data as Record<string,unknown>).id||""),details:{fields:Object.keys(payload)}});
    return json({data},201);
  }
  if(resource==="preferences" && studentMode){
    const {data:student}=await admin.from("students").select("id").eq("auth_user_id",user.id).maybeSingle();
    if(!student)return json({error:"Student profile not found"},404);
    payload.student_id=student.id;
    const {data,error}=await admin.from("student_preferences").upsert(payload,{onConflict:"student_id"}).select(cfg.read.join(",")).single();
    if(error)return json({error:"Could not save preferences"},409);
    return json({data});
  }
  if(!input.id) return json({error:"Record ID required"},400);
  if(resource==="students"||resource==="staff"||resource==="payments") return json({error:"This record type cannot be edited through this endpoint"},403);
  const {data,error}=await admin.from(cfg.table).update({...payload,updated_at:new Date().toISOString()}).eq("id",input.id).select(cfg.read.join(",")).single();
  if(error) return json({error:"Could not update this record."},409);
  await admin.from("audit_logs").insert({actor_user_id:user.id,actor_role:role,action:"update",entity_type:resource,entity_id:input.id,details:{fields:Object.keys(payload)}});
  return json({data});
});