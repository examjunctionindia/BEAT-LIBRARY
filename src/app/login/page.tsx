"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff, LockKeyhole, Smartphone } from "lucide-react";

export default function LoginPage(){
 const router=useRouter();
 const [identifier,setIdentifier]=useState("");
 const [password,setPassword]=useState("");
 const [show,setShow]=useState(false);
 const [error,setError]=useState("");
 const submit=(e:FormEvent)=>{e.preventDefault();setError("This is a visual preview. Secure student login will be enabled after authentication is configured.");};
 return <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-5 py-12 text-[#172b49]">
  <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_25px_80px_rgba(20,42,70,.09)] md:p-10">
   <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><ArrowLeft size={15}/> Back to website</Link>
   <div className="mb-7 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#172b49] text-white"><BookOpen size={24}/></span><span><b className="block tracking-wider">SPIDY</b><small className="text-[10px] tracking-[.16em] text-slate-500">PHYSICAL LIBRARY</small></span></div>
   <small className="font-bold tracking-[.2em] text-[#68869c]">STUDENT ACCESS</small><h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome back</h1><p className="mt-2 text-sm leading-6 text-slate-500">Sign in to view your membership and library updates.</p>
   <form onSubmit={submit} className="mt-8 space-y-5">
    <label className="block text-xs font-semibold">Mobile Number / Student ID<div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4"><Smartphone size={17} className="text-slate-400"/><input required value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Enter mobile number or ID" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/></div></label>
    <label className="block text-xs font-semibold">Password<div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4"><LockKeyhole size={17} className="text-slate-400"/><input required type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/><button type="button" onClick={()=>setShow(!show)} aria-label={show?"Hide password":"Show password"} className="text-slate-400">{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
    <button className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172b49] text-sm font-semibold text-white transition hover:bg-[#294665]">Login <ArrowRight size={16}/></button>
   </form>
   {error&&<p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">{error}</p>}
   <button type="button" onClick={()=>setError("Password recovery will be available after the Owner configures the secure account recovery process.")} className="mt-5 w-full text-center text-xs font-semibold text-[#587c98]">Forgot Password?</button>
   <p className="mt-8 border-t border-slate-100 pt-5 text-center text-[10px] leading-5 text-slate-400">Student accounts are created by the library after admission.<br/>Public self-registration is not available.</p>
   <p className="mt-4 text-center text-[9px] text-slate-400">Preview only · Authentication is not connected</p>
  </section>
 </main>;
}
