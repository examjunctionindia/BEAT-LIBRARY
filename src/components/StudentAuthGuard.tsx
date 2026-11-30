"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import StudentPreview from "@/components/StudentPreview";

export default function StudentAuthGuard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [mobile, setMobile] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setConfigured(false); setReady(true); return; }
    let alive = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!alive) return;
      if (error || !data.user) { router.replace("/login"); return; }
      setMobile(data.user.phone ?? "");
      setReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
      else setMobile(session.user.phone ?? "");
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [router]);

  if (!ready) return <main className="grid min-h-screen place-items-center bg-[#f6f8fb] text-sm text-slate-500">Checking your secure student session…</main>;
  if (!configured) return <main className="grid min-h-screen place-items-center bg-[#f6f8fb] px-5 text-center text-sm text-slate-600">Student login is not configured yet. Please contact the library.</main>;
  return <StudentPreview mobile={mobile} />;
}
