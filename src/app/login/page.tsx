"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff, LockKeyhole, Smartphone } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function toIndianE164(value: string): string | null {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (/^\+91\d{10}$/.test(trimmed)) return trimmed;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setConfigured(false);
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.replace("/student");
    });
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const phone = toIndianE164(mobile);
    if (!phone) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setConfigured(false);
      setError("Login is not configured yet. Please contact the library.");
      return;
    }

    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password,
    });
    setBusy(false);

    if (signInError) {
      setError("Mobile number or password is incorrect. Please try again.");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) { setError("Unable to establish your secure session. Please try again."); return; }
    try {
      const secureSession = await fetch("/api/student/session", {
        method: "POST",
        headers: { Authorization: "Bearer " + sessionData.session.access_token },
      });
      if (!secureSession.ok) throw new Error("Session setup failed");
    } catch {
      await supabase.auth.signOut();
      setError("Secure login setup failed. Please contact the library.");
      return;
    }
    router.replace("/student");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-5 py-12 text-[#172b49]">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_25px_80px_rgba(20,42,70,.09)] md:p-10">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><ArrowLeft size={15}/> Back to website</Link>
        <div className="mb-7 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#172b49] text-white"><BookOpen size={24}/></span><span><b className="block tracking-wider">SPIDY</b><small className="text-[10px] tracking-[.16em] text-slate-500">PHYSICAL LIBRARY</small></span></div>
        <small className="font-bold tracking-[.2em] text-[#68869c]">STUDENT ACCESS</small>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Sign in with the mobile number registered by the library.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-xs font-semibold">Mobile Number
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4"><Smartphone size={17} className="text-slate-400"/><span className="text-sm text-slate-400">+91</span><input required inputMode="numeric" autoComplete="tel-national" value={mobile} onChange={e=>setMobile(e.target.value.replace(/[^0-9+\s-]/g, "").slice(0, 16))} placeholder="Enter 10-digit mobile number" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/></div>
          </label>
          <label className="block text-xs font-semibold">Password
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4"><LockKeyhole size={17} className="text-slate-400"/><input required type={show?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/><button type="button" onClick={()=>setShow(!show)} aria-label={show?"Hide password":"Show password"} className="text-slate-400">{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
          </label>
          <button disabled={busy || !configured} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172b49] text-sm font-semibold text-white transition hover:bg-[#294665] disabled:cursor-not-allowed disabled:opacity-60">{busy?"Signing in…":"Login"} <ArrowRight size={16}/></button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">{error}</p>}
        {!configured && <p role="status" className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">Supabase environment settings are required before login can work.</p>}
        <p className="mt-5 text-center text-xs font-medium text-[#587c98]">Forgot your password? Please contact the library.</p>
        <p className="mt-8 border-t border-slate-100 pt-5 text-center text-[10px] leading-5 text-slate-400">Student accounts are created by the library after admission.<br/>Public self-registration is not available.</p>
      </section>
    </main>
  );
}
