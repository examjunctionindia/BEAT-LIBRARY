import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"public, max-age=60, s-maxage=60"}});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="GET")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)return reply({error:"Public library data unavailable"},503);
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const [plans,notices,settings,shifts]=await Promise.all([
  db.from("membership_plans").select("id,name,duration_months,fee,sort_order").eq("is_public",true).eq("is_active",true).order("sort_order").limit(100),
  db.from("library_notices").select("id,title,body,publish_at,expires_at").eq("status","published").eq("audience","all").or("publish_at.is.null,publish_at.lte."+new Date().toISOString()).or("expires_at.is.null,expires_at.gte."+new Date().toISOString()).order("publish_at",{ascending:false}).limit(30),
  db.from("library_settings").select("library_name,address,phone,whatsapp,email,maps_url,opening_time,closing_time,timezone,currency").eq("id",1).maybeSingle(),
  db.from("library_shifts").select("id,name,start_time,end_time").eq("is_active",true).order("sort_order").limit(20)
 ]);
 if(plans.error||notices.error||settings.error||shifts.error)return reply({error:"Could not load public library information"},500);
 return reply({plans:plans.data||[],notices:notices.data||[],settings:settings.data||null,shifts:shifts.data||[]});
});