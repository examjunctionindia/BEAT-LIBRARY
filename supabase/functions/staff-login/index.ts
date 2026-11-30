import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function mobile10(value:string){const d=value.replace(/\D/g,"");const n=d.length===12&&d.startsWith("91")?d.slice(2):d;return /^[6-9]\d{9}$/.test(n)?n:null;}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!key)return reply({error:"Staff login service not configured"},503);
 let body:any;try{body=await req.json()}catch{return reply({error:"Invalid request"},400)}
 const mobile=mobile10(String(body.mobile||"")),password=String(body.password||"");
 if(!mobile||!password||password.length>128)return reply({error:"Mobile number or password is incorrect"},401);
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:staff,error}=await admin.from("staff_profiles").select("user_id,auth_login_email,status").eq("mobile_number","+91"+mobile).maybeSingle();
 if(error||!staff||staff.status!=="active"||!staff.auth_login_email)return reply({error:"Mobile number or password is incorrect"},401);
 const user=await admin.auth.admin.getUserById(staff.user_id);
 if(user.error||user.data.user?.app_metadata?.role!=="staff")return reply({error:"Staff account is unavailable"},403);
 const signed=await auth.auth.signInWithPassword({email:staff.auth_login_email,password});
 if(signed.error||!signed.data.session)return reply({error:"Mobile number or password is incorrect"},401);
 return reply({access_token:signed.data.session.access_token,refresh_token:signed.data.session.refresh_token,expires_in:signed.data.session.expires_in});
});