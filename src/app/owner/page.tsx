"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ManagementPanel from "@/components/ManagementPanel";
import { getBrowserSupabase } from "@/lib/supabase-browser";
export default function OwnerPage(){
 const router=useRouter(); const [allowed,setAllowed]=useState(false); const [checking,setChecking]=useState(true);
 useEffect(()=>{let active=true; getBrowserSupabase().auth.getSession().then(({data})=>{if(!active)return;const session=data.session;if(!session){router.replace("/owner/setup/");return;}const role=session.user.app_metadata?.role;if(role!=="owner"&&role!=="founder"){setChecking(false);return;}setAllowed(true);setChecking(false);}).catch(()=>router.replace("/owner/setup/"));return()=>{active=false;};},[router]);
 if(checking)return <main className="min-h-screen grid place-items-center bg-slate-950 text-white">Verifying Owner access…</main>;
 if(!allowed)return <main className="min-h-screen grid place-items-center bg-slate-950 px-5 text-center text-white"><section><h1 className="text-xl font-semibold">Owner access required</h1><p className="mt-2 text-sm text-slate-300">This workspace is restricted to the verified library Owner.</p><a className="mt-5 inline-block rounded-lg bg-teal-700 px-4 py-2" href="/owner/setup/">Go to Owner login</a></section></main>;
 return <ManagementPanel role="Owner"/>;
}
