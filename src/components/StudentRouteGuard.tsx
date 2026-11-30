"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudentPreview from "@/components/StudentPreview";
import { getBrowserSupabase } from "@/lib/supabase-browser";

export default function StudentRouteGuard() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    getBrowserSupabase().auth.getSession().then(({ data }) => {
      if (!active) return;
      if (!data.session) {
        router.replace("/student/login");
        return;
      }
      setAllowed(true);
      setChecking(false);
    }).catch(() => router.replace("/student/login"));
    return () => { active = false; };
  }, [router]);

  if (checking || !allowed) {
    return <main className="min-h-screen grid place-items-center bg-slate-950 text-white text-sm">Checking your student session…</main>;
  }
  return <StudentPreview />;
}
