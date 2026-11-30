import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function mobile10(value:string){const d=value.replace(/\D/g,"");const n=d.length===12&&d.startsWith("91")?d.slice(2):d;return /^[6-9]\d{9}$/.test(n)?n:null;}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!key)return reply({error:"Staff service not configured"},503);
 const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");if(!token)return reply({error:"Owner sign-in required"},401);
 const verifier=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:auth,error:authError}=await verifier.auth.getUser(token);
 if(authError||!auth.user)return reply({error:"Session expired"},401);
 const role=String(auth.user.app_metadata?.role||"").toLowerCase();
 if(role!=="owner"&&role!=="founder")return reply({error:"Only the Owner can manage Staff"},403);
 let body:any;try{body=await req.json()}catch{return reply({error:"Invalid request"},400)}
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 if(body.action==="create"){
  const fullName=String(body.fullName||"").trim(),mobile=mobile10(String(body.mobile||"")),password=String(body.password||"");
  const permissions=Array.isArray(body.permissions)?body.permissions.filter((p:unknown)=>typeof p==="string"&&/^[a-z_]+\.(view|add|edit|delete|export|manage|resolve)$/.test(p as string)): [];
  if(fullName.length<2||fullName.length>120||!mobile||password.length<10||password.length>128)return reply({error:"Enter a valid name, Indian mobile and password (minimum 10 characters)."},400);
  const email="staff."+crypto.randomUUID()+"@staff.spidylibrary.in";
  const created=await admin.auth.admin.createUser({email,password,email_confirm:true,app_metadata:{role:"staff",permissions},user_metadata:{account_type:"staff"}});
  if(created.error||!created.data.user)return reply({error:"Staff login could not be created."},409);
  const saved=await admin.from("staff_profiles").insert({user_id:created.data.user.id,full_name:fullName,mobile_number:"+91"+mobile,auth_login_email:email,status:"active",permissions,created_by:auth.user.id});
  if(saved.error){await admin.auth.admin.deleteUser(created.data.user.id);return reply({error:"Staff profile could not be saved; no login was retained."},409);}
  await admin.from("audit_logs").insert({actor_user_id:auth.user.id,actor_role:role,action:"create",entity_type:"staff",entity_id:created.data.user.id,details:{permissions}});
  return reply({staffId:created.data.user.id,fullName,mobile:"+91"+mobile,message:"Staff account created. Share initial password privately."},201);
 }
 if(body.action==="permissions"){
  const userId=String(body.userId||"");
  const permissions=Array.isArray(body.permissions)?body.permissions.filter((p:unknown)=>typeof p==="string"&&/^[a-z_]+\.(view|add|edit|delete|export|manage|resolve)$/.test(p as string)):null;
  if(!userId||!permissions)return reply({error:"Staff ID and permissions are required"},400);
  const target=await admin.auth.admin.getUserById(userId);if(target.error||!target.data.user||target.data.user.app_metadata?.role!=="staff")return reply({error:"Staff account not found"},404);
  const updated=await admin.auth.admin.updateUserById(userId,{app_metadata:{...(target.data.user.app_metadata||{}),role:"staff",permissions}});
  if(updated.error)return reply({error:"Could not update Staff permissions"},409);
  await admin.from("staff_profiles").update({permissions,updated_at:new Date().toISOString()}).eq("user_id",userId);
  await admin.from("audit_logs").insert({actor_user_id:auth.user.id,actor_role:role,action:"permissions_update",entity_type:"staff",entity_id:userId,details:{permissions}});
  return reply({success:true});
 }
 if(body.action==="status"){
  const userId=String(body.userId||""),status=String(body.status||"");
  if(!userId||!["active","inactive","suspended"].includes(status))return reply({error:"Invalid staff status"},400);
  const target=await admin.auth.admin.getUserById(userId);if(target.error||target.data.user?.app_metadata?.role!=="staff")return reply({error:"Staff account not found"},404);
  await admin.auth.admin.updateUserById(userId,{ban_duration:status==="active"?"none":"876000h"});
  const upd=await admin.from("staff_profiles").update({status,updated_at:new Date().toISOString()}).eq("user_id",userId);
  if(upd.error)return reply({error:"Could not update staff status"},409);
  await admin.from("audit_logs").insert({actor_user_id:auth.user.id,actor_role:role,action:"status_update",entity_type:"staff",entity_id:userId,details:{status}});
  return reply({success:true});
 }
 return reply({error:"Unsupported action"},400);
});