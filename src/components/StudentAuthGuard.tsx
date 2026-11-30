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
    const establishSession = async (accessToken: string) => {
      const response = await fetch("/api/student/session", {
        method: "POST",
        headers: { Authorization: "Bearer " + accessToken },
      });
      if (!response.ok) throw new Error("Unable to establish secure student session.");
    };
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!alive) return;
      if (error || !data.session) { router.replace("/login"); return; }
      try {
        await establishSession(data.session.access_token);
        if (!alive) return;
        setMobile(data.session.user.phone ?? "");
        setReady(true);
      } catch {
        await supabase.auth.signOut();
        router.replace("/login");
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!session) {
        await fetch("/api/student/session/logout", { method: "POST" });
        router.replace("/login");
      } else if (event === "TOKEN_REFRESHED" || event === "SIGNED_IN") {
        try { await establishSession(session.access_token); } catch { router.replace("/login"); }
        setMobile(session.user.phone ?? "");
      }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [router]);

  if (!ready) return <main className="grid min-h-screen place-items-center bg-[#f6f8fb] text-sm text-slate-500">Checking your secure student session…</main>;
  if (!configured) return <main className="grid min-h-screen place-items-center bg-[#f6f8fb] px-5 text-center text-sm text-slate-600">Student login is not configured yet. Please contact the library.</main>;
  return <StudentPreview mobile={mobile} />;
}
