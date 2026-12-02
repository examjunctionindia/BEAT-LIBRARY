"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen, Home, LibraryBig, UserRound, Bell, Menu, X, ChevronRight,
  ChevronDown, IdCard, Wallet, CalendarCheck, Armchair, CreditCard,
  Building2, Camera, Clock3, MapPin, Phone, Mail, MessageCircle,
  LifeBuoy, Settings, LockKeyhole, LogOut, Sun, Moon, ShieldCheck,
  FileText, CheckCircle2, CircleHelp, ReceiptText, Users, Wifi,
  Coffee, Sparkles, ArrowUpRight, BookMarked, BadgeCheck, Info
} from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import AnimationSpeedMode from "@/components/AnimationSpeedMode";
import PWAInstall from "@/components/PWAInstall";

type Student = { id:string; student_id:string; full_name:string };
type Assignment = {
  id:string; seat_id:string; shift_id:string; start_date:string;
  end_date:string|null; status:string;
  library_seats:{seat_number:string}|null;
  library_shifts:{name:string;start_time:string;end_time:string}|null;
};
type PageKey = "Home"|"Library"|"My Library"|"My Profile"|"My ID Card"|"My Membership"|"My Shift & Seat"|"My Fees & Payments"|"My Attendance"|"Contact Us"|"Rules & Regulations"|"Help & Support"|"Password Reset"|"Settings"|"Notifications"|"About Library"|"Facilities"|"Gallery"|"Membership & Shift Fees"|"Opening Hours";

const dateText=(v?:string|null)=>v?new Date(v+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"—";
const timeText=(v?:string|null)=>v?v.slice(0,5):"—";
const libraryPages:{title:string;description:string;icon:any;page:PageKey}[]=[
 {title:"About Library",description:"Our library and study environment",icon:BookOpen,page:"About Library"},
 {title:"Facilities",description:"Facilities available at the library",icon:Building2,page:"Facilities"},
 {title:"Gallery",description:"Library photos and videos",icon:Camera,page:"Gallery"},
 {title:"Rules & Regulations",description:"Guidelines for every member",icon:FileText,page:"Rules & Regulations"},
 {title:"Membership & Shift Fees",description:"Plans, timings and fee information",icon:CreditCard,page:"Membership & Shift Fees"},
 {title:"Opening Hours",description:"Library operating schedule",icon:Clock3,page:"Opening Hours"},
 {title:"Contact Us",description:"Reach the library team",icon:Phone,page:"Contact Us"}
];
const personalPages:{title:string;description:string;icon:any;page:PageKey}[]=[
 {title:"My Profile",description:"Your personal account details",icon:UserRound,page:"My Profile"},
 {title:"My Membership",description:"Membership duration and status",icon:BadgeCheck,page:"My Membership"},
 {title:"My Shift & Seat",description:"Your assigned shift and seat",icon:Armchair,page:"My Shift & Seat"},
 {title:"My Fees & Payments",description:"Fee summary and receipts",icon:Wallet,page:"My Fees & Payments"},
 {title:"My Attendance",description:"Your date-wise attendance",icon:CalendarCheck,page:"My Attendance"},
 {title:"My ID Card",description:"View and print your library ID",icon:IdCard,page:"My ID Card"}
];

export default function StudentPortal(){
 const router=useRouter();
 const [student,setStudent]=useState<Student|null>(null);
 const [mobile,setMobile]=useState("");
 const [assignments,setAssignments]=useState<Assignment[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [page,setPage]=useState<PageKey>("Home");
 const [menu,setMenu]=useState(false);
 const [noticeOpen,setNoticeOpen]=useState(false);
 const [theme,setTheme]=useState<"Light"|"Dark"|"System">("System");
 const [systemDark,setSystemDark]=useState(false);
 const [studentPhoto,setStudentPhoto]=useState("");
 const [settingNotice,setSettingNotice]=useState("");
 const today=new Date().toISOString().slice(0,10);

 useEffect(()=>{let live=true;const load=async()=>{
  try{
   const supabase=getBrowserSupabase();
   const {data:{user},error:userError}=await supabase.auth.getUser();
   if(userError||!user)throw new Error("Your login session could not be verified. Please sign in again.");
   const {data:profile,error:profileError}=await supabase.from("students").select("id, student_id, full_name").eq("auth_user_id",user.id).maybeSingle();
   if(profileError)throw profileError;
   if(!profile)throw new Error("Student profile was not found for this account. Please contact the library staff.");
   const {data:rows,error:rowsError}=await supabase.from("seat_assignments").select("id, seat_id, shift_id, start_date, end_date, status, library_seats(seat_number), library_shifts(name,start_time,end_time)").eq("student_id",profile.id).order("start_date",{ascending:false});
   if(rowsError)throw rowsError;
   if(live){setStudent(profile as Student);setMobile(user.phone??"");setStudentPhoto(String(user.user_metadata?.avatar_url??user.user_metadata?.picture??""));setAssignments((rows??[]) as unknown as Assignment[]);setError("");}
  }catch(e){if(live)setError(e instanceof Error?e.message:"Student details could not be loaded.");}
  finally{if(live)setLoading(false);}
 };void load();return()=>{live=false}},[]);
 useEffect(()=>{const saved=localStorage.getItem("beat-student-theme");if(saved==="Dark"||saved==="Light"||saved==="System")setTheme(saved)},[]);
 useEffect(()=>{const query=window.matchMedia("(prefers-color-scheme: dark)");const update=()=>setSystemDark(query.matches);update();query.addEventListener("change",update);return()=>query.removeEventListener("change",update)},[]);
 const effectiveTheme=theme==="System"?(systemDark?"Dark":"Light"):theme;
 useEffect(()=>{document.documentElement.dataset.studentTheme=effectiveTheme;localStorage.setItem("beat-student-theme",theme);},[theme,effectiveTheme]);
 const current=useMemo(()=>assignments.filter(a=>(a.status==="active"||a.status==="pending")&&a.start_date<=today&&(!a.end_date||a.end_date>=today)),[assignments,today]);
 const active=current.find(a=>a.status==="active")??current[0]??null;
 const name=student?.full_name??"Student";
 const id=student?.student_id??"—";
 const initials=name.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase();
 const open=(next:PageKey)=>{setPage(next);setMenu(false);setNoticeOpen(false);window.scrollTo({top:0,behavior:"smooth"})};
 async function logout(){await getBrowserSupabase().auth.signOut();router.replace("/student/login");router.refresh();}
 const notice=(msg:string)=>{setSettingNotice(msg);window.setTimeout(()=>setSettingNotice(""),3200)};
 async function changeStudentPhoto(event:React.ChangeEvent<HTMLInputElement>){const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith("image/")){notice("Please select an image file.");return;}try{const data=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error("Could not read photo."));reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error("Could not open photo."));img.onload=()=>{const canvas=document.createElement("canvas");canvas.width=160;canvas.height=160;const ctx=canvas.getContext("2d");if(!ctx){reject(new Error("Photo editor is unavailable."));return;}const side=Math.min(img.width,img.height),sx=(img.width-side)/2,sy=(img.height-side)/2;ctx.drawImage(img,sx,sy,side,side,0,0,160,160);resolve(canvas.toDataURL("image/jpeg",0.62));};img.src=String(reader.result);};reader.readAsDataURL(file);});const {error}=await getBrowserSupabase().auth.updateUser({data:{avatar_url:data}});if(error)throw error;setStudentPhoto(data);notice("Student photo updated.");}catch(e){notice(e instanceof Error?e.message:"Photo could not be updated.");}finally{event.target.value="";}}
 const nav=[{label:"Home" as PageKey,icon:Home},{label:"Library" as PageKey,icon:LibraryBig},{label:"My Library" as PageKey,icon:BookMarked}];
 const status=active?.status==="pending"?"Pending":active?"Assigned":"Not assigned";
 const expiry=active?.end_date?dateText(active.end_date):"—";

 return <main className={"student-portal "+(effectiveTheme==="Dark"?"portal-dark":"")}>
  <div className="portal-topline"><ShieldCheck size={14}/> STUDENT PORTAL <span>·</span> YOUR PERSONAL LIBRARY SPACE</div>
  <header className="portal-header">
   <button className="portal-brand portal-student-trigger" onClick={()=>setMenu(true)} aria-label="Open student menu"><span className="portal-brand-mark portal-student-avatar">{studentPhoto?<img src={studentPhoto} alt="Student photo"/>:<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#0878e8"/><circle cx="50" cy="36" r="19" fill="#fff"/><path d="M13 92c3-23 17-34 37-34s34 11 37 34" fill="#fff"/></svg>}</span><span><b>{name}</b><small>STUDENT</small></span></button>
   <div className="portal-header-actions">
    <button className="portal-icon-btn" onClick={()=>open("Notifications")} aria-label="Notifications"><Bell size={19}/></button>
    <AnimationSpeedMode placement="inline"/>
    <PWAInstall placement="inline"/>
    <button className="portal-icon-btn portal-about-header" onClick={()=>open("About Library")} aria-label="About library"><Info size={19}/></button>
   </div>
  </header>
  <div className="portal-shell">
   <aside className="portal-sidebar"><small className="portal-side-label">STUDENT SPACE</small>{nav.map(({label,icon:Icon})=><button key={label} onClick={()=>open(label)} className={page===label?"active":""}><Icon size={19}/><span>{label}</span></button>)}<div className="portal-sidebar-profile"><span className="portal-mini-avatar"><UserRound size={18}/></span><span><b>{name}</b><small>{id}</small></span></div></aside>
   <section className="portal-content">
    <div className="portal-heading-row"><div><small>SPIDY PHYSICAL LIBRARY / STUDENT</small><h1>{page}</h1><p>Everything important for your library routine.</p></div></div>
    {loading&&<div className="portal-message"><Sparkles size={16}/> Loading your student information…</div>}
    {error&&<div className="portal-alert" role="alert">{error}</div>}
    {settingNotice&&<div className="portal-message" role="status">{settingNotice}</div>}

    {page==="Home"&&<div className="portal-grid">
     <section className="portal-welcome"><div className="portal-welcome-copy"><small>YOUR STUDENT SPACE</small><h2>Welcome back,</h2><h3>{name}</h3><p>Stay focused. Keep moving towards your goals.</p><span className="portal-id-chip"><IdCard size={14}/> STUDENT ID · {id}</span></div><div className="portal-3d-book"><div className="portal-book-spine"></div><div className="portal-book-cover"><BookOpen size={34}/><b>SPIDY</b><small>PHYSICAL LIBRARY</small><i>FOCUS · LEARN · GROW</i></div></div></section>
     <section className="portal-summary-card"><div className="portal-card-title"><span className="portal-icon-square teal"><BadgeCheck size={19}/></span><span><small>MEMBERSHIP</small><b>My Membership</b></span><span className={"portal-status "+(active?.status==="active"?"good":"neutral")}>{loading?"Loading":status}</span></div><div className="portal-summary-values"><div><small>SEAT</small><b>{loading?"…":active?.library_seats?.seat_number??"Pending"}</b></div><div><small>SHIFT</small><b>{loading?"…":active?.library_shifts?.name??"Not assigned"}</b></div><div><small>EXPIRY</small><b>{loading?"…":expiry}</b></div></div><button className="portal-card-link" onClick={()=>open("My Membership")}>View membership <ChevronRight size={16}/></button></section>
     <section className="portal-summary-card"><div className="portal-card-title"><span className="portal-icon-square amber"><Wallet size={19}/></span><span><small>FEES & PAYMENTS</small><b>Payment information</b></span></div><p className="portal-card-note">Your recorded fee balance and receipts will appear here when payment records are connected.</p><button className="portal-card-link" onClick={()=>open("My Fees & Payments")}>View payments <ChevronRight size={16}/></button></section>
     <section className="portal-notice-card"><button className="portal-notice-toggle" onClick={()=>setNoticeOpen(v=>!v)} aria-expanded={noticeOpen}><span className="portal-icon-square violet"><Bell size={19}/></span><span><small>LIBRARY UPDATES</small><b>Important Notices</b></span><ChevronDown className={noticeOpen?"rotated":""} size={18}/></button>{noticeOpen&&<div className="portal-notice-empty">No published notices are available right now.</div>}</section>
    </div>}

    {page==="Library"&&<div className="portal-library-grid">{libraryPages.map(({title,description,icon:Icon,page:target})=><button className="portal-feature-card" key={title} onClick={()=>open(target)}><span className="portal-icon-square teal"><Icon size={20}/></span><b>{title}</b><p>{description}</p><ChevronRight size={17}/></button>)}</div>}

    {page==="My Library"&&<div className="portal-library-grid">{personalPages.map(({title,description,icon:Icon,page:target})=><button className="portal-feature-card" key={title} onClick={()=>open(target)}><span className="portal-icon-square teal"><Icon size={20}/></span><b>{title}</b><p>{description}</p><ChevronRight size={17}/></button>)}</div>}

    {page==="My Profile"&&<section className="portal-detail-card"><div className="portal-profile-large"><span className="portal-profile-photo"><UserRound size={34}/></span><div><small>STUDENT PROFILE</small><h2>{name}</h2><span>Student ID · {id}</span></div></div><div className="portal-detail-grid"><div><small>FULL NAME</small><b>{name}</b></div><div><small>STUDENT ID</small><b>{id}</b></div><div><small>REGISTERED MOBILE</small><b>{mobile||"Not available"}</b></div></div><p className="portal-muted">To update personal information, contact the library Owner or authorized Staff.</p></section>}

    {(page==="My Membership"||page==="My Shift & Seat")&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square teal"><Armchair size={20}/></span><div><small>ASSIGNMENT DETAILS</small><h2>{page}</h2></div></div>{loading?<p className="portal-muted">Loading assignment…</p>:current.length===0?<p className="portal-muted">No current seat or shift assignment is available for your account.</p>:current.map(a=><article className="portal-assignment" key={a.id}><div className="portal-assignment-head"><b>{a.library_seats?.seat_number??"Seat pending"}</b><span className={"portal-status "+(a.status==="active"?"good":"neutral")}>{a.status}</span></div><div className="portal-detail-grid"><div><small>SHIFT</small><b>{a.library_shifts?.name??"—"}</b></div><div><small>TIMING</small><b>{timeText(a.library_shifts?.start_time)} – {timeText(a.library_shifts?.end_time)}</b></div><div><small>START DATE</small><b>{dateText(a.start_date)}</b></div><div><small>EXPIRY / END</small><b>{a.end_date?dateText(a.end_date):"Ongoing"}</b></div></div></article>)}</section>}

    {page==="My Fees & Payments"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square amber"><ReceiptText size={20}/></span><div><small>PAYMENT RECORDS</small><h2>My Fees & Payments</h2></div></div><p className="portal-muted">The payment records connection is not available yet. Once Owner or Staff records payments in the management panel, your total fee, paid amount, pending balance, payment method and receipt history will be shown here.</p><div className="portal-info-note"><ShieldCheck size={17}/> Students cannot edit payment records or make online payments from this page.</div></section>}

    {page==="My Attendance"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square teal"><CalendarCheck size={20}/></span><div><small>ATTENDANCE RECORD</small><h2>My Attendance</h2></div></div><p className="portal-muted">Your date-wise attendance will appear here when attendance records are connected. Attendance is recorded by Owner or authorized Staff.</p></section>}

    {page==="My ID Card"&&<section className="portal-id-card-wrap"><article className="portal-id-card"><div className="portal-id-card-head"><BookOpen size={22}/><span><b>SPIDY</b><small>PHYSICAL LIBRARY</small></span></div><div className="portal-id-card-person"><span className="portal-profile-photo"><UserRound size={35}/></span><div><small>STUDENT ID CARD</small><h2>{name}</h2><b>{id}</b></div></div><div className="portal-id-card-foot"><span>STUDENT MEMBER</span><span>FOCUS · LEARN · GROW</span></div></article><button className="portal-primary-button" onClick={()=>window.print()}>Print ID Card</button><p className="portal-muted">Your library logo and student photo can be displayed here once uploaded to your student profile.</p></section>}

    {page==="Contact Us"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square teal"><Phone size={20}/></span><div><small>GET IN TOUCH</small><h2>Contact Us</h2></div></div><p className="portal-muted">Library contact details and location will be published here by the Owner or authorized Staff.</p><div className="portal-info-note"><MapPin size={17}/> Library address and map link not published yet.</div></section>}

    {page==="Rules & Regulations"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square teal"><FileText size={20}/></span><div><small>SHARED STUDY SPACE</small><h2>Rules & Regulations</h2></div></div><ol className="portal-rules-list"><li>Maintain silence and respect the study environment.</li><li>Keep your study area clean and organised.</li><li>Follow your assigned seat and shift timings.</li><li>Handle library furniture and facilities responsibly.</li><li>Follow instructions from authorised library staff.</li><li>Discuss membership and payment queries with the library desk.</li></ol></section>}

    {page==="Help & Support"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square violet"><LifeBuoy size={20}/></span><div><small>WE'RE HERE TO HELP</small><h2>Help & Support</h2></div></div><p className="portal-muted">Issue reports, suggestions, staff replies and resolution tracking will be enabled after the support workflow is connected.</p><button className="portal-primary-button" onClick={()=>notice("Support submission is not connected yet. Please contact the library staff.")}>Report an Issue <ArrowUpRight size={16}/></button></section>}

    {page==="Password Reset"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square violet"><LockKeyhole size={20}/></span><div><small>ACCOUNT SECURITY</small><h2>Password Reset</h2></div></div><div className="portal-info-note"><ShieldCheck size={18}/> Password reset option is available in your Student Menu. The verification and reset process is still being finalized. For now, contact the library Owner or authorized Staff to securely reset your password.</div></section>}

    {page==="Settings"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square teal"><Settings size={20}/></span><div><small>YOUR PREFERENCES</small><h2>Settings</h2></div></div><div className="portal-setting-row"><span><b>Appearance</b><small>Choose Light, Dark or follow your device theme</small></span><div className="portal-theme-switch"><button className={theme==="Light"?"chosen":""} onClick={()=>setTheme("Light")}><Sun size={15}/> Light</button><button className={theme==="Dark"?"chosen":""} onClick={()=>setTheme("Dark")}><Moon size={15}/> Dark</button><button className={theme==="System"?"chosen":""} onClick={()=>setTheme("System")}><Settings size={15}/> System</button></div></div><div className="portal-setting-row"><span><b>Animation mode</b><small>Use the site-wide animation setting</small></span><span className="portal-muted">Managed by website setting</span></div><div className="portal-setting-row"><span><b>Language</b><small>Language selection is not part of the current plan</small></span><span className="portal-muted">English</span></div></section>}

    {page==="Notifications"&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square amber"><Bell size={20}/></span><div><small>LIBRARY UPDATES</small><h2>Notifications</h2></div></div><p className="portal-muted">There are no published notifications at this time.</p></section>}

    {["About Library","Facilities","Gallery","Membership & Shift Fees","Opening Hours"].includes(page)&&<section className="portal-detail-card"><div className="portal-section-title"><span className="portal-icon-square teal"><LibraryBig size={20}/></span><div><small>LIBRARY INFORMATION</small><h2>{page}</h2></div></div><p className="portal-muted">{page==="About Library"?"Library introduction and purpose will be published here.":page==="Facilities"?"Published library facilities will appear here.":page==="Gallery"?"Library photos and videos will appear here when added by the library team.":page==="Membership & Shift Fees"?"Published membership plans, shift timings and fees will appear here.":"The library's current opening and closing hours will be published here."}</p><div className="portal-info-note"><ShieldCheck size={17}/> This information will be managed by Owner or authorized Staff.</div></section>}
   </section>
  </div>
  <nav className="portal-bottom-nav" aria-label="Student navigation">{nav.map(({label,icon:Icon})=><button key={label} className={page===label?"active":""} onClick={()=>open(label)}><Icon size={19}/><span>{label}</span></button>)}</nav>
  {menu&&<div className="portal-drawer-backdrop" onClick={()=>setMenu(false)}><aside className="portal-drawer" role="dialog" aria-modal="true" aria-label="Student menu" onClick={e=>e.stopPropagation()}><div className="portal-drawer-head"><button className="portal-close-button" onClick={()=>setMenu(false)} aria-label="Close menu"><X size={20}/></button><div className="portal-drawer-avatar">{studentPhoto?<img src={studentPhoto} alt="Student photo"/>:<svg viewBox="0 0 100 100" role="img" aria-label="Default student avatar"><circle cx="50" cy="50" r="50" fill="#0878e8"/><circle cx="50" cy="36" r="19" fill="#fff"/><path d="M13 92c3-23 17-34 37-34s34 11 37 34" fill="#fff"/></svg>}<label className="portal-avatar-camera" aria-label="Change student photo"><Camera size={19}/><input type="file" accept="image/*" onChange={changeStudentPhoto}/></label></div><h2>{name}</h2><p>{mobile?mobile:`Student ID · ${id}`}</p></div><div className="portal-menu-theme"><small>THEME</small><div className="portal-theme-segment"><button className={theme==="System"?"chosen":""} onClick={()=>setTheme("System")}><Settings size={15}/> System</button><button className={theme==="Light"?"chosen":""} onClick={()=>setTheme("Light")}><Sun size={15}/> Light</button><button className={theme==="Dark"?"chosen":""} onClick={()=>setTheme("Dark")}><Moon size={15}/> Dark</button></div></div><div className="portal-drawer-list">
   {[["My Profile",UserRound],["My ID Card",IdCard],["My Library",BookMarked],["Contact Us",Phone],["Rules & Regulations",FileText],["Help & Support",LifeBuoy],["Password Reset",LockKeyhole],["Settings",Settings]].map(([label,Icon]:any)=><button key={label} onClick={()=>open(label as PageKey)}><Icon size={18}/><span>{label}</span><ChevronRight size={16}/></button>)}
   <button className="portal-logout" onClick={logout}><LogOut size={18}/><span>Logout</span><ChevronRight size={16}/></button>
  </div><footer className="portal-drawer-footer">SPIDY PHYSICAL LIBRARY<br/><a href="/">← Back to Public Website</a></footer></aside></div>}
  <style jsx global>{`
  .student-portal{--pbg:#f4f7fb;--psurface:#fff;--ptext:#17243a;--pmuted:#78869b;--pline:#e5eaf1;--psoft:#f7f9fc;min-height:100vh;background:var(--pbg);color:var(--ptext);padding-bottom:82px;transition:background .25s,color .25s}.student-portal.portal-dark{--pbg:#101722;--psurface:#182231;--ptext:#eef4fb;--pmuted:#9baabe;--pline:#29384b;--psoft:#131d2a}.portal-topline{height:28px;display:flex;align-items:center;justify-content:center;gap:7px;background:#112d32;color:#a8e9df;font-size:9px;font-weight:800;letter-spacing:1.4px}.portal-header{height:76px;display:flex;align-items:center;justify-content:space-between;gap:15px;padding:0 max(22px,calc((100vw - 1180px)/2));border-bottom:1px solid var(--pline);background:var(--psurface)}.portal-brand{display:flex;align-items:center;gap:10px;color:var(--ptext);text-decoration:none;border:0;padding:0;background:transparent;cursor:pointer;text-align:left}.portal-brand-mark{width:64px;height:64px;display:grid;place-items:center;border-radius:50%;overflow:hidden;background:#e9f3f2;color:#257e79}.portal-brand-mark img,.portal-brand-mark svg{width:100%;height:100%;object-fit:cover;display:block}.portal-brand>span:last-child{display:grid;gap:3px}.portal-brand b{font-size:16px;letter-spacing:.2px}.portal-brand small{font-size:8px;letter-spacing:1.2px;color:var(--pmuted)}.portal-student-trigger{cursor:pointer}.portal-student-avatar{flex:0 0 46px;border:1px solid var(--pline)}.portal-header-actions{display:flex;align-items:center;gap:10px}.portal-icon-btn{width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--pline);border-radius:12px;background:var(--psurface);color:var(--ptext);cursor:pointer}.portal-profile-button{display:flex;align-items:center;gap:9px;padding:5px 10px;border:1px solid var(--pline);border-radius:12px;background:var(--psurface);color:var(--ptext);cursor:pointer;text-align:left}.portal-profile-button>span:nth-child(2){display:grid;gap:2px}.portal-profile-button b{font-size:11px}.portal-profile-button small{font-size:9px;color:var(--pmuted)}.portal-mini-avatar{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:#e9f3f2;color:#257e79}.portal-mini-avatar img{width:100%;height:100%;object-fit:cover;display:block}.portal-menu-button{display:none}.portal-shell{max-width:1180px;margin:0 auto;padding:30px 22px;display:grid;grid-template-columns:205px minmax(0,1fr);gap:28px}.portal-sidebar{position:sticky;top:18px;align-self:start;min-height:340px;padding:15px;border:1px solid var(--pline);border-radius:18px;background:var(--psurface)}.portal-side-label{display:block;padding:6px 10px 14px;color:var(--pmuted);font-size:9px;font-weight:800;letter-spacing:1.4px}.portal-sidebar>button{width:100%;height:46px;display:flex;align-items:center;gap:11px;padding:0 11px;border:0;border-radius:11px;background:transparent;color:var(--pmuted);font-size:12px;font-weight:650;text-align:left;cursor:pointer}.portal-sidebar>button.active{background:#e8f4f2;color:#176f6a}.portal-sidebar-profile{display:flex;align-items:center;gap:9px;margin-top:35px;padding:13px 4px 3px;border-top:1px solid var(--pline)}.portal-sidebar-profile>span:last-child{display:grid;gap:3px}.portal-sidebar-profile b{font-size:10px;color:var(--ptext)}.portal-sidebar-profile small{font-size:9px;color:var(--pmuted)}.portal-content{min-width:0}.portal-heading-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:24px}.portal-heading-row small,.portal-card-title small,.portal-section-title small,.portal-profile-large small{font-size:9px;font-weight:800;letter-spacing:1.3px;color:var(--pmuted)}.portal-heading-row h1{margin:7px 0 5px;font-size:28px;letter-spacing:-.7px;color:var(--ptext)}.portal-heading-row p{margin:0;font-size:12px;color:var(--pmuted)}.portal-about-header{width:auto;min-width:72px;padding:0 12px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:12px;font-weight:700}.portal-header-actions{display:flex;align-items:center;gap:10px}.portal-about-button{display:flex;align-items:center;gap:5px;padding:9px 12px;border:1px solid var(--pline);border-radius:10px;background:var(--psurface);color:var(--ptext);font-size:11px;font-weight:700;cursor:pointer}.portal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.portal-welcome{grid-column:1/-1;min-height:220px;display:flex;align-items:center;justify-content:space-between;gap:22px;padding:27px 32px;border:1px solid #cfe5e2;border-radius:20px;background:radial-gradient(ellipse at 82% 45%,rgba(64,190,177,.2),transparent 32%),linear-gradient(120deg,#f7fcfb,#eaf5f3);overflow:hidden}.portal-welcome-copy>small{font-size:9px;font-weight:800;letter-spacing:1.5px;color:#5d918b}.portal-welcome-copy h2{margin:9px 0 0;font-size:27px;line-height:1.1;color:#153a3b}.portal-welcome-copy h3{margin:3px 0 9px;font-size:30px;line-height:1.1;color:#1c7974}.portal-welcome-copy p{margin:0 0 15px;font-size:12px;color:#607e7b}.portal-id-chip{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border:1px solid #d4e7e4;border-radius:8px;background:#fff9;color:#467b76;font-size:9px;font-weight:800;letter-spacing:.4px}.portal-3d-book{position:relative;width:130px;height:155px;flex:0 0 130px;perspective:700px;transform:rotate(-7deg);animation:portalBookFloat 5s ease-in-out infinite}.portal-book-cover{position:absolute;inset:5px 4px 5px 15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;border:1px solid #62c6b8;border-radius:4px 9px 9px 4px;background:linear-gradient(145deg,#165f5c,#0b3338 70%,#071e27);color:#b9eee5;box-shadow:9px 12px 0 #d2e4df,12px 16px 28px #164d4c44;transform:rotateY(-18deg);transform-style:preserve-3d}.portal-book-cover b{font-size:14px;letter-spacing:2px}.portal-book-cover small{font-size:6px;letter-spacing:1.3px}.portal-book-cover i{margin-top:15px;font-size:6px;letter-spacing:1px;font-style:normal}.portal-book-spine{position:absolute;top:7px;bottom:7px;left:5px;width:17px;border-radius:3px 0 0 3px;background:linear-gradient(90deg,#07252b,#1c6963);transform:skewY(-2deg)}@keyframes portalBookFloat{0%,100%{transform:translateY(0) rotate(-7deg)}50%{transform:translateY(-7px) rotate(-4deg)}}.portal-summary-card,.portal-notice-card{padding:19px 20px;border:1px solid var(--pline);border-radius:16px;background:var(--psurface);box-shadow:0 8px 24px #13284406}.portal-card-title{display:flex;align-items:center;gap:11px}.portal-card-title>span:nth-child(2){display:grid;gap:4px;flex:1}.portal-card-title b{font-size:13px;color:var(--ptext)}.portal-icon-square{width:39px;height:39px;display:grid;place-items:center;border-radius:11px;flex:0 0 39px}.portal-icon-square.teal{background:#e7f4f1;color:#27877e}.portal-icon-square.amber{background:#fff2df;color:#b97a23}.portal-icon-square.violet{background:#eeedff;color:#7064ce}.portal-status{display:inline-flex;padding:6px 9px;border-radius:20px;font-size:9px;font-weight:800;text-transform:capitalize}.portal-status.good{background:#e8f7ef;color:#21845f}.portal-status.neutral{background:#f1f3f7;color:#738095}.portal-summary-values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:19px;padding-top:15px;border-top:1px solid var(--pline)}.portal-summary-values>div{display:grid;gap:6px}.portal-summary-values small,.portal-detail-grid small{font-size:8px;font-weight:800;letter-spacing:.8px;color:var(--pmuted)}.portal-summary-values b{font-size:12px;color:var(--ptext);overflow-wrap:anywhere}.portal-card-link{display:flex;align-items:center;gap:4px;margin-top:13px;padding:0;border:0;background:transparent;color:#28847c;font-size:10px;font-weight:800;cursor:pointer}.portal-card-note{font-size:11px;line-height:1.7;color:var(--pmuted)}.portal-notice-card{grid-column:1/-1;padding:0;overflow:hidden}.portal-notice-toggle{width:100%;display:flex;align-items:center;gap:12px;padding:17px 20px;border:0;background:transparent;text-align:left;cursor:pointer;color:var(--ptext)}.portal-notice-toggle>span:nth-child(2){display:grid;gap:4px;flex:1}.portal-notice-toggle small{font-size:9px;font-weight:800;letter-spacing:1px;color:var(--pmuted)}.portal-notice-toggle b{font-size:13px}.portal-notice-toggle>svg{color:var(--pmuted);transition:transform .2s}.portal-notice-toggle>svg.rotated{transform:rotate(180deg)}.portal-notice-empty{padding:0 20px 18px;font-size:11px;color:var(--pmuted)}.portal-library-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.portal-feature-card{position:relative;min-height:150px;display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:19px;border:1px solid var(--pline);border-radius:16px;background:var(--psurface);text-align:left;color:var(--ptext);cursor:pointer;transition:transform .2s,border-color .2s,box-shadow .2s}.portal-feature-card:hover{transform:translateY(-3px);border-color:#a8d6d0;box-shadow:0 12px 25px #183c3b0c}.portal-feature-card>b{font-size:13px}.portal-feature-card>p{margin:0;font-size:10px;line-height:1.6;color:var(--pmuted)}.portal-feature-card>svg:last-child{position:absolute;right:16px;top:20px;color:var(--pmuted)}.portal-detail-card{padding:23px;border:1px solid var(--pline);border-radius:17px;background:var(--psurface)}.portal-section-title{display:flex;align-items:center;gap:12px;margin-bottom:20px}.portal-section-title h2{margin:5px 0 0;font-size:18px;color:var(--ptext)}.portal-muted{font-size:12px;line-height:1.8;color:var(--pmuted)}.portal-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:20px}.portal-detail-grid>div{display:grid;gap:7px;padding:13px;border-radius:10px;background:var(--psoft)}.portal-detail-grid b{font-size:12px;color:var(--ptext);overflow-wrap:anywhere}.portal-profile-large{display:flex;align-items:center;gap:14px;padding-bottom:20px;border-bottom:1px solid var(--pline)}.portal-profile-large h2{margin:5px 0;font-size:20px;color:var(--ptext)}.portal-profile-large>div:last-child>span{font-size:10px;color:var(--pmuted)}.portal-profile-photo{width:66px;height:66px;display:grid;place-items:center;border:1px solid var(--pline);border-radius:50%;background:var(--psoft);color:#458e88}.portal-assignment{margin-top:14px;padding:16px;border:1px solid var(--pline);border-radius:13px}.portal-assignment-head{display:flex;align-items:center;justify-content:space-between;gap:10px}.portal-assignment-head>b{font-size:16px;color:var(--ptext)}.portal-info-note,.portal-message{display:flex;align-items:flex-start;gap:10px;padding:14px;border:1px solid #d4e8e3;border-radius:11px;background:#eff8f6;color:#2a716b;font-size:11px;line-height:1.7}.portal-info-note{margin-top:17px}.portal-alert{padding:14px;border:1px solid #f1d5d0;border-radius:11px;background:#fff4f1;color:#a44838;font-size:12px;line-height:1.7;margin-bottom:14px}.portal-rules-list{display:grid;gap:13px;padding-left:20px;font-size:12px;line-height:1.7;color:var(--ptext)}.portal-primary-button{display:inline-flex;align-items:center;gap:8px;padding:11px 15px;border:0;border-radius:10px;background:#167c75;color:white;font-size:11px;font-weight:800;cursor:pointer}.portal-setting-row{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:17px 0;border-bottom:1px solid var(--pline)}.portal-setting-row:last-child{border-bottom:0}.portal-setting-row>span:first-child{display:grid;gap:5px}.portal-setting-row b{font-size:12px;color:var(--ptext)}.portal-setting-row small{font-size:10px;color:var(--pmuted)}.portal-theme-switch{display:flex;gap:5px}.portal-theme-switch{display:flex;flex-wrap:wrap;gap:5px}.portal-theme-switch button{display:flex;align-items:center;gap:5px;padding:8px 10px;border:1px solid var(--pline);border-radius:8px;background:var(--psoft);color:var(--pmuted);font-size:10px;cursor:pointer}.portal-theme-switch button.chosen{border-color:#9acfc8;background:#e7f4f1;color:#207a73}.portal-id-card-wrap{max-width:440px}.portal-id-card{padding:24px;border:1px solid #b6d9d3;border-radius:18px;background:linear-gradient(145deg,#f5fbfa,#dcefeb);color:#164c4a;box-shadow:0 18px 40px #1a4c4a14}.portal-id-card-head{display:flex;align-items:center;gap:9px;padding-bottom:18px;border-bottom:1px solid #c8e0dc}.portal-id-card-head>span{display:grid;gap:2px}.portal-id-card-head b{font-size:14px;letter-spacing:1px}.portal-id-card-head small{font-size:7px;letter-spacing:1.5px}.portal-id-card-person{display:flex;align-items:center;gap:14px;padding:22px 0}.portal-id-card-person .portal-profile-photo{background:#fff;color:#267d77;border-color:#c5e0dc}.portal-id-card-person>div{display:grid;gap:5px}.portal-id-card-person small{font-size:8px;letter-spacing:1px}.portal-id-card-person h2{margin:0;font-size:19px}.portal-id-card-person b{font-size:11px}.portal-id-card-foot{display:flex;justify-content:space-between;gap:10px;padding-top:15px;border-top:1px solid #c8e0dc;font-size:8px;font-weight:800;letter-spacing:.8px}.portal-id-card-wrap>.portal-primary-button{margin-top:15px}.portal-bottom-nav{display:none}.portal-drawer-backdrop{position:fixed;inset:0;z-index:1000;display:flex;justify-content:flex-end;background:#09121dcc;backdrop-filter:blur(5px)}.portal-drawer{width:min(390px,100%);height:100%;overflow-y:auto;padding:22px;background:var(--psurface);color:var(--ptext);box-shadow:-20px 0 60px #0002;animation:portalDrawerIn .24s ease-out}@keyframes portalDrawerIn{from{transform:translateX(35px);opacity:.6}to{transform:translateX(0);opacity:1}}.portal-drawer-head{position:relative;display:flex;flex-direction:column;align-items:center;padding:22px 0 20px;border-bottom:1px solid var(--pline)}.portal-close-button{position:absolute;right:0;top:0;width:36px;height:36px;display:grid;place-items:center;border:1px solid var(--pline);border-radius:10px;background:var(--psurface);color:var(--ptext);cursor:pointer}.portal-drawer-avatar{position:relative;width:132px;height:132px;display:grid;place-items:center;overflow:visible;border:3px solid var(--psurface);border-radius:50%;background:#0878e8;color:#fff;box-shadow:0 0 0 1px #8fcbd0}.portal-drawer-avatar>img,.portal-drawer-avatar>svg{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}.portal-avatar-camera{position:absolute;right:-2px;bottom:3px;width:42px;height:42px;display:grid;place-items:center;border:2px solid var(--psurface);border-radius:50%;background:#fff;color:#2999b5;cursor:pointer;box-shadow:0 0 0 1px #9dd2da}.portal-avatar-camera input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}.portal-drawer-head h2{margin:18px 0 5px;font-size:20px}.portal-drawer-head p{margin:0;font-size:13px;color:var(--pmuted)}.portal-menu-theme{padding:20px 0 16px}.portal-menu-theme>small{display:block;margin:0 0 10px;font-size:14px;font-weight:700;color:var(--pmuted)}.portal-theme-segment{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:5px;border:1px solid var(--pline);border-radius:36px;background:var(--psoft)}.portal-theme-segment button{min-height:42px;display:flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:30px;background:transparent;color:var(--pmuted);font-size:12px;font-weight:700}.portal-theme-segment button.chosen{background:#079bb6;color:#fff;box-shadow:0 4px 12px #079bb633}.portal-drawer-list{display:grid;gap:4px;padding-top:14px}.portal-drawer-list button{width:100%;min-height:47px;display:flex;align-items:center;gap:11px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--ptext);font-size:12px;text-align:left;cursor:pointer}.portal-drawer-list button:hover{background:var(--psoft)}.portal-drawer-list button>span{flex:1}.portal-drawer-list button>svg:first-child{color:#528e88}.portal-drawer-list button>svg:last-child{color:var(--pmuted)}.portal-drawer-list .portal-logout{margin-top:9px;border-top:1px solid var(--pline);border-radius:0;color:#b54a40}.portal-drawer-list .portal-logout>svg:first-child{color:#b54a40}.portal-drawer-footer{padding:20px 8px;font-size:9px;line-height:2;color:var(--pmuted);letter-spacing:.7px}.portal-drawer-footer a{color:#28847c;font-size:11px;letter-spacing:0}.portal-dark .portal-welcome{background:radial-gradient(ellipse at 82% 45%,rgba(64,190,177,.14),transparent 32%),linear-gradient(120deg,#1b3337,#1a2d35);border-color:#2b4b50}.portal-dark .portal-welcome-copy h2,.portal-dark .portal-welcome-copy h3{color:#d1f2eb}.portal-dark .portal-welcome-copy p,.portal-dark .portal-welcome-copy>small{color:#a5c9c3}.portal-dark .portal-id-chip{background:#1a2d35;border-color:#365b5a;color:#b2dcd5}.portal-dark .portal-summary-card,.portal-dark .portal-notice-card,.portal-dark .portal-feature-card,.portal-dark .portal-detail-card{box-shadow:none}.portal-dark .portal-sidebar>button.active{background:#203e40;color:#a8e5db}.portal-dark .portal-status.good{background:#183b31;color:#9ce0be}.portal-dark .portal-info-note,.portal-dark .portal-message{background:#1b3435;border-color:#2c5554;color:#b1e1d8}.portal-dark .portal-alert{background:#3b2728;border-color:#684142;color:#f0b7af}.portal-dark .portal-theme-switch button.chosen{background:#203e40;color:#b2e7df}.portal-dark .portal-id-card{background:linear-gradient(145deg,#1b3839,#213c3e);border-color:#355d5b;color:#d3f3ec}.portal-dark .portal-id-card-head,.portal-dark .portal-id-card-foot{border-color:#365b5a}.portal-dark .portal-id-card-person .portal-profile-photo{background:#203e40;color:#b1e5dc;border-color:#365b5a}@media(max-width:850px){.portal-shell{grid-template-columns:1fr;gap:0;padding:24px 18px}.portal-sidebar{display:none}.portal-header{padding:0 18px}.portal-student-trigger{display:flex;width:auto;height:auto;justify-content:flex-start;padding:0;border:0;background:transparent;border-radius:0;gap:12px}.portal-student-trigger>span:last-child{display:grid;align-content:center}.portal-student-trigger b{font-size:21px;font-weight:750}.portal-student-trigger small{font-size:9px;letter-spacing:1.1px}.portal-menu-button{display:none}.portal-bottom-nav{position:fixed;z-index:50;bottom:0;left:0;right:0;height:72px;display:grid;grid-template-columns:repeat(3,1fr);padding:7px max(14px,env(safe-area-inset-left)) calc(7px + env(safe-area-inset-bottom));border-top:1px solid var(--pline);background:var(--psurface);box-shadow:0 -8px 25px #12223b0a}.portal-bottom-nav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;border-radius:11px;background:transparent;color:var(--pmuted);font-size:9px;font-weight:700;cursor:pointer}.portal-bottom-nav button.active{background:#e8f4f2;color:#176f6a}.portal-dark .portal-bottom-nav button.active{background:#203e40;color:#a8e5db}}@media(max-width:600px){.portal-topline{font-size:7px;letter-spacing:.9px}.portal-header{height:67px;padding:0 14px}.portal-brand-mark{width:36px;height:36px}.portal-brand b{font-size:13px}.portal-brand small{font-size:7px}.portal-header-actions{gap:7px}.portal-icon-btn{width:36px;height:36px}.portal-shell{padding:20px 13px}.portal-heading-row{margin-bottom:17px}.portal-heading-row h1{font-size:25px}.portal-heading-row p{font-size:11px}.portal-about-button{padding:8px 9px}.portal-grid{gap:11px}.portal-welcome{min-height:190px;padding:20px 18px}.portal-welcome-copy h2{font-size:22px}.portal-welcome-copy h3{font-size:24px}.portal-welcome-copy p{max-width:180px;font-size:10px;line-height:1.6}.portal-3d-book{width:90px;height:118px;flex-basis:90px;transform:scale(.88) rotate(-7deg);margin-right:-5px}.portal-book-cover{inset:4px 3px 4px 12px}.portal-book-cover b{font-size:11px}.portal-book-cover small,.portal-book-cover i{font-size:5px}.portal-book-cover i{margin-top:9px}.portal-book-spine{width:13px}.portal-summary-card{padding:14px}.portal-card-title{gap:8px}.portal-icon-square{width:34px;height:34px;flex-basis:34px}.portal-card-title b{font-size:11px}.portal-card-title small{font-size:7px;letter-spacing:.8px}.portal-status{padding:5px 7px;font-size:8px}.portal-summary-values{gap:5px;margin-top:14px;padding-top:12px}.portal-summary-values small{font-size:7px}.portal-summary-values b{font-size:10px}.portal-card-link{font-size:9px}.portal-card-note{font-size:10px;line-height:1.6}.portal-library-grid{gap:10px}.portal-feature-card{min-height:143px;padding:15px;gap:9px}.portal-feature-card>b{font-size:11px}.portal-feature-card>p{font-size:9px}.portal-feature-card>svg:last-child{right:12px;top:15px}.portal-detail-card{padding:17px}.portal-detail-grid{gap:9px}.portal-detail-grid>div{padding:10px}.portal-detail-grid b{font-size:10px}.portal-setting-row{align-items:flex-start;flex-direction:column}.portal-theme-switch{width:100%}.portal-theme-switch button{flex:1;justify-content:center}.portal-id-card{padding:19px}.portal-id-card-person h2{font-size:16px}.portal-id-card-foot{font-size:7px}.portal-notice-toggle{padding:14px}.portal-drawer{padding:18px}.portal-drawer-list button{min-height:45px}}@media(prefers-reduced-motion:reduce){.student-portal *{animation:none!important;transition:none!important}}@media print{body *{visibility:hidden!important}.portal-id-card,.portal-id-card *{visibility:visible!important}.portal-id-card{position:absolute;left:0;top:0;width:85mm;box-shadow:none}.portal-id-card-wrap>.portal-primary-button,.portal-id-card-wrap>.portal-muted{display:none!important}}

/* BEAT-LIBRARY signature visual layer — free CSS/WebGL effects, mode-aware */
html.anim-mode-full .student-portal{
  position:relative;isolation:isolate;overflow:hidden;
  background:
    radial-gradient(ellipse at 7% 8%,rgba(105,128,255,.12),transparent 28%),
    radial-gradient(ellipse at 95% 35%,rgba(34,193,205,.11),transparent 31%),
    radial-gradient(ellipse at 50% 100%,rgba(133,102,255,.07),transparent 35%),
    var(--pbg)
}
html.anim-mode-full .student-portal:before{
  content:"";position:absolute;inset:-20%;z-index:-1;pointer-events:none;
  background:conic-gradient(from 90deg at 50% 50%,transparent 0 24%,rgba(99,125,255,.055) 35%,transparent 47%,rgba(34,193,205,.06) 62%,transparent 76%);
  filter:blur(40px);animation:beatPortalAurora 32s linear infinite
}
html.anim-mode-full .portal-topline{
  position:relative;background:linear-gradient(90deg,#0b1529,#142747 50%,#102d3b);
  color:#aabce4;border-bottom:1px solid rgba(118,145,255,.25);
  box-shadow:0 4px 25px rgba(31,58,112,.14)
}
html.anim-mode-full .portal-header{
  background:rgba(255,255,255,.72);backdrop-filter:blur(18px) saturate(150%);
  -webkit-backdrop-filter:blur(18px) saturate(150%);border-bottom-color:rgba(125,145,205,.2)
}
html.anim-mode-full .portal-brand-mark{box-shadow:0 0 0 4px rgba(91,119,239,.12),0 8px 22px rgba(37,70,144,.22);transform:translateZ(20px)}
html.anim-mode-full .portal-heading-row h1{
  background:linear-gradient(100deg,#172640,#596de4 48%,#18aeb8);
  background-size:220% auto;background-clip:text;-webkit-background-clip:text;color:transparent;
  animation:beatPortalText 9s ease-in-out infinite
}
html.anim-mode-full .portal-welcome{
  position:relative;isolation:isolate;transform-style:preserve-3d;
  border:1px solid rgba(109,164,181,.5);
  background:
    radial-gradient(ellipse at 82% 30%,rgba(110,134,255,.26),transparent 35%),
    radial-gradient(ellipse at 18% 100%,rgba(25,190,181,.17),transparent 42%),
    linear-gradient(125deg,#f8fcff,#eaf5f6 54%,#f1f0ff);
  box-shadow:0 18px 50px rgba(33,69,117,.10),inset 0 1px rgba(255,255,255,.9);
  animation:beatWelcomeFloat 7s ease-in-out infinite
}
html.anim-mode-full .portal-welcome:before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;
  background:linear-gradient(115deg,transparent 20%,rgba(255,255,255,.5) 42%,transparent 58%);
  transform:translateX(-120%);animation:beatPortalShine 8s ease-in-out infinite
}
html.anim-mode-full .portal-welcome-copy h3{
  background:linear-gradient(100deg,#167c7b,#5e6fe5,#19a9b7);
  background-size:200% auto;background-clip:text;-webkit-background-clip:text;color:transparent;
  animation:beatPortalText 8s ease-in-out infinite
}
html.anim-mode-full .portal-3d-book{filter:drop-shadow(0 18px 24px rgba(20,66,94,.24));transform-style:preserve-3d}
html.anim-mode-full .portal-book-cover{
  box-shadow:10px 14px 0 #d4e6e2,14px 20px 36px rgba(16,67,74,.25),inset 0 1px rgba(255,255,255,.3);
  border-color:#8ce5d9
}
html.anim-mode-full .portal-summary-card,
html.anim-mode-full .portal-notice-card,
html.anim-mode-full .portal-feature-card,
html.anim-mode-full .portal-detail-card{
  position:relative;overflow:hidden;transform-style:preserve-3d;
  border-color:rgba(132,151,197,.26);
  background:linear-gradient(145deg,rgba(255,255,255,.96),rgba(247,250,255,.9));
  box-shadow:0 12px 34px rgba(27,48,87,.07),inset 0 1px rgba(255,255,255,.9);
  transition:transform .32s cubic-bezier(.2,.8,.2,1),box-shadow .32s,border-color .32s
}
html.anim-mode-full .portal-summary-card:before,
html.anim-mode-full .portal-feature-card:before{
  content:"";position:absolute;inset:0;pointer-events:none;opacity:0;
  background:radial-gradient(circle at var(--glow-x,50%) var(--glow-y,50%),rgba(104,130,255,.17),transparent 58%);
  transition:opacity .3s
}
html.anim-mode-full .portal-summary-card:hover:before,
html.anim-mode-full .portal-feature-card:hover:before{opacity:1}
html.anim-mode-full .portal-summary-card:hover,
html.anim-mode-full .portal-feature-card:hover{
  transform:perspective(900px) rotateX(2deg) rotateY(-2deg) translateY(-5px);
  border-color:rgba(102,132,234,.5);box-shadow:0 22px 45px rgba(30,55,103,.13)
}
html.anim-mode-full .portal-icon-square{box-shadow:0 6px 15px rgba(61,112,153,.12);transform:translateZ(18px)}
html.anim-mode-full .portal-card-link{transition:gap .2s,color .2s}
html.anim-mode-full .portal-card-link:hover{gap:10px;color:#5269df}
html.anim-mode-full .portal-bottom-nav{
  background:rgba(255,255,255,.86);backdrop-filter:blur(18px) saturate(150%);
  -webkit-backdrop-filter:blur(18px) saturate(150%);box-shadow:0 -10px 32px rgba(25,45,84,.08)
}
html.anim-mode-full .portal-bottom-nav button{transition:transform .22s,background .22s,color .22s}
html.anim-mode-full .portal-bottom-nav button:active{transform:scale(.93)}
html.anim-mode-balanced .portal-welcome,
html.anim-mode-balanced .portal-summary-card,
html.anim-mode-balanced .portal-feature-card{transition:box-shadow .25s,border-color .25s,transform .25s}
html.anim-mode-balanced .portal-summary-card:hover,
html.anim-mode-balanced .portal-feature-card:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(27,48,87,.08)}
@keyframes beatPortalAurora{to{transform:rotate(360deg)}}
@keyframes beatPortalText{0%,100%{background-position:0% center}50%{background-position:100% center}}
@keyframes beatWelcomeFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes beatPortalShine{0%,68%,100%{transform:translateX(-120%)}35%{transform:translateX(120%)}}
@media(max-width:600px){
 html.anim-mode-full .portal-welcome{animation-duration:9s;box-shadow:0 12px 32px rgba(33,69,117,.09)}
 html.anim-mode-full .portal-summary-card:hover,html.anim-mode-full .portal-feature-card:hover{transform:translateY(-2px)}
}
@media(prefers-reduced-motion:reduce){
 html.anim-mode-full .student-portal:before,html.anim-mode-full .portal-heading-row h1,
 html.anim-mode-full .portal-welcome,html.anim-mode-full .portal-welcome:before,
 html.anim-mode-full .portal-welcome-copy h3{animation:none!important}
}

  `}
/* NEXT-LEVEL ambient background: animated holographic grid, nebulae and orbiting book rings */
html.anim-mode-full .student-portal:after{
  content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  background-image:
    radial-gradient(circle at 12% 22%,rgba(111,127,255,.16) 0 1px,transparent 2px),
    radial-gradient(circle at 76% 18%,rgba(63,220,230,.18) 0 1px,transparent 2px),
    radial-gradient(circle at 48% 72%,rgba(174,121,255,.14) 0 1px,transparent 2px),
    radial-gradient(circle at 88% 82%,rgba(91,164,255,.14) 0 1px,transparent 2px),
    linear-gradient(rgba(95,125,218,.055) 1px,transparent 1px),
    linear-gradient(90deg,rgba(95,125,218,.055) 1px,transparent 1px),
    radial-gradient(ellipse at 14% 36%,rgba(70,95,255,.12),transparent 34%),
    radial-gradient(ellipse at 84% 58%,rgba(20,194,204,.10),transparent 35%);
  background-size:190px 190px,230px 230px,270px 270px,310px 310px,46px 46px,46px 46px,100% 100%,100% 100%;
  background-position:0 0,40px 70px,100px 20px,20px 130px,0 0,0 0,0 0,0 0;
  opacity:.82;animation:beatHoloDrift 28s linear infinite
}
html.anim-mode-full .portal-3d-book:before,
html.anim-mode-full .portal-3d-book:after{
  content:"";position:absolute;pointer-events:none;border:1px solid rgba(87,190,255,.55);
  border-radius:50%;left:-30%;right:-28%;top:27%;height:54%;
  transform:rotateX(66deg) rotateZ(-24deg);
  box-shadow:0 0 14px rgba(75,168,255,.12),inset 0 0 12px rgba(75,168,255,.08);
  z-index:0;animation:beatBookOrbit 9s linear infinite
}
html.anim-mode-full .portal-3d-book:after{
  left:-18%;right:-38%;top:18%;height:70%;
  border-color:rgba(171,119,255,.48);transform:rotateX(68deg) rotateZ(32deg);
  animation-duration:13s;animation-direction:reverse
}
html.anim-mode-full .portal-book-cover,
html.anim-mode-full .portal-book-spine{z-index:1}
@keyframes beatHoloDrift{
  0%{background-position:0 0,40px 70px,100px 20px,20px 130px,0 0,0 0,0 0,0 0}
  50%{background-position:90px -60px,-70px 150px,180px -90px,120px 40px,23px -23px,-23px 23px,0 0,0 0}
  100%{background-position:190px -190px,270px 300px,370px -250px,330px -180px,46px -46px,-46px 46px,0 0,0 0}
}
@keyframes beatBookOrbit{0%{filter:hue-rotate(0deg);opacity:.62}50%{filter:hue-rotate(35deg);opacity:1}100%{filter:hue-rotate(0deg);opacity:.62}}
html.anim-mode-balanced .student-portal:after{opacity:.25;background-size:260px 260px,280px 280px,320px 320px,340px 340px,60px 60px,60px 60px,100% 100%,100% 100%;animation:none}
html.anim-mode-balanced .portal-3d-book:before,
html.anim-mode-balanced .portal-3d-book:after{animation:none;opacity:.35}
html.anim-mode-lite .student-portal:before,
html.anim-mode-lite .student-portal:after,
html.anim-mode-lite .portal-3d-book:before,
html.anim-mode-lite .portal-3d-book:after{display:none!important}
@media(max-width:600px){
 html.anim-mode-full .student-portal:after{background-size:230px 230px,270px 270px,300px 300px,340px 340px,38px 38px,38px 38px,100% 100%,100% 100%;opacity:.55}
 html.anim-mode-full .portal-3d-book:before,html.anim-mode-full .portal-3d-book:after{opacity:.55}
}
@media(prefers-reduced-motion:reduce){
 html.anim-mode-full .student-portal:after,html.anim-mode-full .portal-3d-book:before,
 html.anim-mode-full .portal-3d-book:after{animation:none!important}
}

  </style>
 </main>;
}
