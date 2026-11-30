"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import ManagementPanel from "@/components/ManagementPanel";
import {getBrowserSupabase} from "@/lib/supabase-browser";
export default function StaffPage(){const router=useRouter();const [allowed,setAllowed]=useState(false);const [checking,setChecking]=useState(true);useEffect(()=>{let active=true;getBrowserSupabase().auth.getSession().then(({data})=>{if(!active)return;const session=data.session;if(!session){router.replace("/staff/login");return;}if(String(session.user.app_metadata?.role||"").toLowerCase()!=="staff"){setChecking(false);return;}setAllowed(true);setChecking(false)}).catch(()=>router.replace("/staff/login"));return()=>{active=false}},[router]);if(checking)return <main className="min-h-screen grid place-items-center bg-slate-950 text-white">Verifying Staff access…</main>;if(!allowed)return <main className="min-h-screen grid place-items-center bg-slate-950 text-white">Staff account access required.</main>;return <ManagementPanel role="Staff"/>}
