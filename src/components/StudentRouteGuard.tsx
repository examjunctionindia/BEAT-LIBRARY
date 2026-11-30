"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudentPreview from "@/components/StudentPreview";
import { getBrowserSupabase } from "@/lib/supabase-browser";
export default function StudentRouteGuard(){
 const router=useRouter();const [checking,setChecking]=useState(true);const [allowed,setAllowed]=useState(false);
 useEffect(()=>{let active=true;getBrowserSupabase().auth.getSession().then(({data})=>{if(!active)return;const session=data.session;if(!session){router.replace("/student/login");return;}const role=String(session.user.app_metadata?.role||"").toLowerCase();if(role!=="student"){setChecking(false);setAllowed(false);return;}setAllowed(true);setChecking(false);}).catch(()=>router.replace("/student/login"));return()=>{active=false};},[router]);
 if(checking)return <main className="min-h-screen grid place-items-center bg-slate-950 text-white text-sm">Checking your student session…</main>;
 if(!allowed)return <main className="min-h-screen grid place-items-center bg-slate-950 text-white"><p>Student account access required.</p></main>;
 return <StudentPreview/>;
}
