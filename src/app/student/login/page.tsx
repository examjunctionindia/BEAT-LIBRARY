"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LibraryBig, LockKeyhole, Phone, ShieldCheck } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://lrsorrpjtwzjwqclhqwm.supabase.co";
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_HULKDfhvAkc-1lOnr1p-ag_s8HJxeOM";

export default function StudentLoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [needsStudentId, setNeedsStudentId] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/student-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: PUBLISHABLE_KEY },
        body: JSON.stringify({ mobile, password, ...(studentId.trim() ? { studentId: studentId.trim() } : {}) }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409 && result.needsStudentId) {
        setNeedsStudentId(true);
        setNotice(result.error || "Is mobile number par ek se adhik account hain. Apni Library ID enter karein.");
        return;
      }
      if (!response.ok || !result.access_token || !result.refresh_token) {
        setNotice(result.error || "Login nahi ho paya. Mobile number aur password check karein.");
        return;
      }
      const supabase = getBrowserSupabase();
      const { error } = await supabase.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      if (error) throw error;
      router.replace("/student");
      router.refresh();
    } catch {
      setNotice("Login service se connection nahi ho paya. Thodi der baad dobara try karein.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-900 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-black/30">
        <div className="bg-gradient-to-br from-cyan-700 via-teal-700 to-slate-900 px-7 pb-9 pt-7 text-white">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/80 transition hover:text-white"><ArrowLeft size={17} /> Public Website</Link>
          <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10"><LibraryBig size={29} /></div>
          <p className="mt-5 text-xs font-semibold tracking-[0.24em] text-cyan-100">SPIDY PHYSICAL LIBRARY</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Student Login</h1>
          <p className="mt-2 text-sm leading-6 text-white/75">Sign in to view your personal library account.</p>
        </div>
        <div className="px-7 py-8">
          <div className="mb-6 flex gap-3 rounded-2xl border border-cyan-100 bg-cyan-50 p-4 text-sm leading-5 text-cyan-950">
            <ShieldCheck className="mt-0.5 shrink-0 text-cyan-700" size={19} />
            <p>Your mobile number and initial password are provided by the Owner or authorized Staff at admission.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Mobile Number</span>
              <span className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10">
                <Phone size={18} className="text-slate-400" /><span className="text-sm text-slate-500">+91</span>
                <input type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" maxLength={10} required value={mobile}
                  onChange={e => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Enter 10-digit mobile number"
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" aria-label="10-digit mobile number" />
              </span>
            </label>
            {needsStudentId && <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Library ID</span>
              <input value={studentId} onChange={e=>setStudentId(e.target.value.toUpperCase())} required placeholder="Example: LIB001"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10" />
            </label>}
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Password</span>
              <span className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/10">
                <LockKeyhole size={18} className="text-slate-400" />
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password}
                  onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" />
                <button type="button" onClick={()=>setShowPassword(v=>!v)} className="text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
              </span>
            </label>
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Signing in..." : "Login to Student Panel"}
            </button>
          </form>
          {notice && <p role="status" aria-live="polite" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">{notice}</p>}
          <p className="mt-6 text-center text-xs leading-5 text-slate-500">Having trouble signing in? Please contact the library Owner or authorized Staff.</p>
          <p className="mt-8 border-t border-slate-100 pt-5 text-center text-xs text-slate-400">© SPIDY Physical Library</p>
        </div>
      </div>
    </main>
  );
}
