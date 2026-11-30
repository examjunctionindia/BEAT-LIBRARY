"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, BookOpen, ArrowUpRight, ChevronDown, GraduationCap, Target, Sparkles } from "lucide-react";

const links = [
  { label: "Home", href: "/" },
  { label: "About Library", href: "/about" },
  { label: "Library Facilities", href: "/facilities" },
  { label: "Library Rules & Regulations", href: "/rules" },
  { label: "Contact Us", href: "/contact" },
  { label: "Student Login", href: "/login" },
];

const notices = [
  "Welcome to SPIDY Physical Library",
  "Library admission is available in person",
];

export default function PublicHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openNotice, setOpenNotice] = useState<number | null>(null);
  return (
    <main className="min-h-screen bg-[#f7f8fa] text-[#17243a]">
      <header className="sticky top-0 z-40 flex h-[76px] items-center justify-between border-b border-slate-200/70 bg-white/95 px-5 backdrop-blur md:px-12">
        <Link href="/" className="flex items-center gap-3" aria-label="SPIDY Physical Library home">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#172b49] text-white"><BookOpen size={23}/></span>
          <span className="leading-tight"><b className="block text-[17px] tracking-[.08em]">SPIDY</b><small className="text-[10px] font-semibold tracking-[.17em] text-slate-500">PHYSICAL LIBRARY</small></span>
        </Link>
        <button onClick={() => setMenuOpen(true)} aria-label="Open navigation menu" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-[#172b49] transition hover:bg-slate-50"><Menu size={22}/></button>
      </header>

      <section className="relative isolate flex min-h-[590px] items-center overflow-hidden bg-[#142844] px-6 py-20 text-white md:min-h-[660px] md:px-16">
        <div className="absolute inset-0 -z-20 bg-[url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=85')] bg-cover bg-center"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101e34]/95 via-[#152945]/80 to-[#172a43]/30"/>
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-2xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-[.2em] text-slate-100"><Sparkles size={13}/> YOUR LEARNING SPACE</span>
            <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-.045em] md:text-7xl">A quiet place<br/>for <span className="text-[#b9d9e7]">big goals.</span></h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-slate-200 md:text-base">Welcome to SPIDY Physical Library. Make space for focus, build a steady routine, and give your learning the attention it deserves.</p>
            <Link href="/login" className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-[#172b49] shadow-xl transition hover:-translate-y-0.5">Student Login <ArrowUpRight size={17}/></Link>
          </div>
        </div>
        <div className="absolute bottom-7 right-8 hidden items-center gap-3 text-xs text-white/75 md:flex"><span className="h-px w-12 bg-white/60"/>FOCUS · LEARN · GROW</div>
      </section>

      <section id="about" className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[.9fr_1.1fr] md:px-12 md:py-28">
        <div><small className="font-bold tracking-[.2em] text-[#63869b]">ABOUT OUR LIBRARY</small><h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">A space shaped<br/>around learning.</h2></div>
        <div className="grid gap-5 sm:grid-cols-3">
          {[{title:"About Library",body:"A dedicated physical space for focused study.",Icon:BookOpen},{title:"Our Purpose",body:"To support consistency, concentration and learning.",Icon:Target},{title:"Our Highlights",body:"An organised and welcoming study environment.",Icon:GraduationCap}].map(({title,body,Icon})=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_35px_rgba(23,43,73,.04)]"><Icon className="text-[#5e8298]" size={23}/><h3 className="mt-6 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{body}</p></article>)}
        </div>
      </section>

      <section id="notices" className="border-y border-slate-200 bg-white px-6 py-16 md:px-12 md:py-20">
        <div className="mx-auto max-w-6xl"><small className="font-bold tracking-[.2em] text-[#63869b]">LATEST UPDATES</small><h2 className="mt-3 text-3xl font-semibold tracking-tight">Latest Notices</h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {notices.map((notice, i)=><div key={notice}><button onClick={()=>setOpenNotice(openNotice===i?null:i)} aria-expanded={openNotice===i} className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-semibold md:text-base"><span>{notice}</span><ChevronDown className={"shrink-0 text-slate-400 transition-transform "+(openNotice===i?"rotate-180":"")}/></button>{openNotice===i&&<div className="pb-5 pr-8 text-sm leading-7 text-slate-500">For the latest information, please contact the library directly.</div>}</div>)}
          </div>
        </div>
      </section>

      <section id="facilities" className="mx-auto max-w-6xl px-6 py-16 md:px-12"><small className="font-bold tracking-[.2em] text-[#63869b]">SPIDY PHYSICAL LIBRARY</small><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">Explore the library facilities, rules and contact information from the navigation menu.</p></section>
      <section id="rules" className="sr-only">Library Rules & Regulations</section>
      <section id="contact" className="sr-only">Contact Us</section>
      <footer className="border-t border-slate-200 bg-white px-6 py-7 text-center text-sm font-semibold tracking-wide text-[#172b49]">SPIDY PHYSICAL LIBRARY</footer>

      {menuOpen&&<div className="fixed inset-0 z-50 bg-[#101e34]/55" onClick={()=>setMenuOpen(false)}><aside role="dialog" aria-modal="true" aria-label="Website navigation" onClick={e=>e.stopPropagation()} className="ml-auto flex h-full w-full max-w-sm flex-col bg-white p-6 shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 pb-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#172b49] text-white"><BookOpen size={20}/></span><b className="text-sm tracking-wide">SPIDY LIBRARY</b></div><button onClick={()=>setMenuOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100"><X size={20}/></button></div><nav className="mt-5 flex flex-col">{links.map(link=><Link key={link.label} href={link.href} onClick={()=>setMenuOpen(false)} className="flex items-center justify-between border-b border-slate-100 py-4 text-sm font-medium text-slate-700 transition hover:text-[#52768e]">{link.label}<ArrowUpRight size={15} className="text-slate-400"/></Link>)}</nav></aside></div>}
    </main>
  );
}
