"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff, LockKeyhole, Smartphone, IdCard } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function toIndianMobile(value: string): string | null {
  const digits = value.replace(/\\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [studentId, setStudentId] = useState("");
  const [needsStudentId, setNeedsStudentId] = useState(false);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setConfigured(false); return; }
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.replace("/student");
    });
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const normalizedMobile = toIndianMobile(mobile);
    if (!normalizedMobile) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabase || !supabaseUrl || !publishableKey) {
      setConfigured(false);
      setError("Login is not configured yet. Please contact the library.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/student-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: publishableKey },
        body: JSON.stringify({ mobile: normalizedMobile, studentId: studentId.trim(), password }),
      });
      const result = await response.json() as {
        error?: string; needsStudentId?: boolean;
        access_token?: string; refresh_token?: string;
      };

      if (response.status === 409 && result.needsStudentId) {
        setNeedsStudentId(true);
        setError("This mobile number is linked to more than one student. Enter your Library ID.");
        return;
      }
      if (!response.ok || !result.access_token || !result.refresh_token) {
        setError(result.error || "Mobile number or password is incorrect.");
        return;
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      if (sessionError) {
        setError("Secure login could not be completed. Please try again.");
        return;
      }
      router.replace("/student");
      router.refresh();
    } catch {
      setError("Unable to connect to the login service. Please try again.");
    } finally {
      setBusy(false);
    }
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
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4"><Smartphone size={17} className="text-slate-400"/><span className="text-sm text-slate-400">+91</span><input required inputMode="numeric" autoComplete="tel-national" value={mobile} onChange={e=>setMobile(e.target.value.replace(/[^0-9+\\s-]/g, "").slice(0, 16))} placeholder="Enter 10-digit mobile number" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/></div>
          </label>
          {needsStudentId && <label className="block text-xs font-semibold">Library ID
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4"><IdCard size={17} className="text-slate-400"/><input required value={studentId} onChange={e=>setStudentId(e.target.value.toUpperCase().slice(0, 20))} placeholder="e.g. LIB001" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/></div>
          </label>}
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
