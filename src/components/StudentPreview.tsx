"use client";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import {useState} from "react";
import Link from "next/link";
import {BookOpen,Home,Library,ClipboardCheck,Wallet,UserRound,Bell,Menu,X,ChevronDown,ChevronRight,Sun,Moon,Languages,LogOut,LockKeyhole,Settings,LifeBuoy,IdCard,FileText,Armchair,ReceiptText,CalendarCheck,MessageCircle,Phone,Mail,Send,ShieldCheck} from "lucide-react";

type Item={label:string;icon:typeof UserRound};
const groups:{title:string;icon:typeof UserRound;items:Item[]}[]=[
 {title:"Account",icon:UserRound,items:[{label:"My Profile",icon:UserRound},{label:"My ID Card",icon:IdCard},{label:"My Documents",icon:FileText},{label:"Reset Password",icon:LockKeyhole}]},
 {title:"Library Details",icon:Library,items:[{label:"My Seat & Shift",icon:Armchair},{label:"Payment History",icon:ReceiptText},{label:"Attendance History",icon:CalendarCheck}]},
 {title:"Preferences",icon:Settings,items:[{label:"Theme",icon:Sun},{label:"Language",icon:Languages},{label:"Settings & Preferences",icon:Settings}]},
 {title:"Help & Support",icon:LifeBuoy,items:[{label:"Report an Issue",icon:Send},{label:"Call Library",icon:Phone},{label:"Chat on WhatsApp",icon:MessageCircle},{label:"Send us an Email",icon:Mail}]},
 {title:"Account Action",icon:LogOut,items:[{label:"Logout",icon:LogOut}]}
];
const primary=[{name:"Home",icon:Home},{name:"My Library",icon:Library},{name:"Attendance",icon:ClipboardCheck},{name:"Payments",icon:Wallet}];
export default function StudentPreview(){
 const router=useRouter();
 const [drawer,setDrawer]=useState(false),[expanded,setExpanded]=useState("Account"),[page,setPage]=useState("Home"),[dark,setDark]=useState(false),[language,setLanguage]=useState("English"),[notice,setNotice]=useState("");
 const openPage=(label:string)=>{setPage(label);setDrawer(false)};
 const flash=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(""),2600)};
 return <main className={"student-app "+(dark?"student-dark":"")}>
  <div className="student-preview-banner"><ShieldCheck size={15}/> STUDENT ACCOUNT · Dashboard information is being connected</div>
  <header className="student-header">
   <Link href="/" className="student-brand"><span><BookOpen/></span><b>SPIDY <i>LIBRARY</i></b></Link>
   <div className="student-header-actions"><button className="student-bell" onClick={()=>openPage("Notifications")} aria-label="Notifications"><Bell/></button>
    <button className="student-profile-trigger" onClick={()=>setDrawer(true)} aria-label="Open student profile menu"><span className="student-avatar">AS</span><span><b>Sample Student</b><small>LIB001</small></span><ChevronDown size={16}/></button>
    <button className="student-menu-trigger" onClick={()=>setDrawer(true)} aria-label="Open menu"><Menu/></button>
   </div>
  </header>
  <div className="student-layout">
   <aside className="student-sidebar"><div className="student-side-caption">STUDENT SPACE</div>{primary.map(({name,icon:Icon})=><button key={name} className={page===name?"selected":""} onClick={()=>openPage(name)}><Icon size={18}/><span>{name}</span></button>)}
    <button onClick={()=>openPage("My Profile")} className={page==="My Profile"?"selected":""}><UserRound size={18}/><span>Profile</span></button>
    <div className="student-sidebar-bottom"><div className="student-avatar">AS</div><span><b>Sample Student</b><small>LIB001</small></span></div>
   </aside>
   <section className="student-main">
    <div className="student-page-heading"><div><small>SPIDY PHYSICAL LIBRARY / STUDENT</small><h1>{page}</h1><p>Your personal library space.</p></div></div>
    {notice&&<div className="student-toast" role="status">{notice}</div>}
    {page==="Home"&&<><div className="student-greeting"><div><small>YOUR LEARNING SPACE</small><h2>Hi, Sample Student ✦</h2><p>Welcome back to your learning space.</p></div><div className="student-greeting-mark"><BookOpen/></div></div><div className="student-home-grid">
      <article className="student-id-card"><div className="id-card-top"><span><BookOpen/> SPIDY LIBRARY</span><IdCard/></div><div className="id-card-body"><div className="id-photo">AS</div><div><small>STUDENT IDENTITY CARD</small><h3>Sample Student</h3><b>LIB001</b></div></div><div className="id-card-foot"><span>PHYSICAL LIBRARY MEMBER</span><span>PREVIEW</span></div></article>
      <article className="student-home-card"><div className="student-card-heading"><span><Bell/></span><div><small>QUICK ACCESS</small><h3>Student Menu</h3></div></div><p>Tap your profile photo or name in the top bar to open all account sections.</p><button onClick={()=>setDrawer(true)}>Open Profile Menu <ChevronRight size={15}/></button></article>
    </div></>}
    {page!=="Home"&&<article className="student-panel"><div className="student-section-title"><div><small>STUDENT ACCOUNT</small><h2>{page}</h2></div></div><p className="student-muted-note">This is a frontend preview. Real student information and actions will be connected after authentication and database setup.</p></article>}
   </section>
  </div>
  <nav className="student-bottom-nav">{primary.map(({name,icon:Icon})=><button key={name} className={page===name?"active":""} onClick={()=>openPage(name)}><Icon size={19}/><span>{name}</span></button>)}</nav>
  {drawer&&<div className="student-menu-layer" onClick={()=>setDrawer(false)}>
   <aside className="student-menu-panel" role="dialog" aria-modal="true" aria-label="Student profile menu" onClick={e=>e.stopPropagation()}>
    <div className="student-menu-head"><div className="student-drawer-profile"><div className="student-avatar large">AS</div><div><small>STUDENT ACCOUNT</small><h2>Sample Student</h2><span>Library ID · LIB001</span></div></div><button onClick={()=>setDrawer(false)} aria-label="Close menu"><X/></button></div>
    <div className="student-menu-items student-accordion">{groups.map(({title,icon:Icon,items})=><section className="student-menu-group" key={title}>
      <button className={"student-menu-group-trigger "+(expanded===title?"expanded":"")} onClick={()=>setExpanded(expanded===title?"":title)} aria-expanded={expanded===title}><Icon size={19}/><span>{title}</span><ChevronDown className="student-group-chevron" size={17}/></button>
      {expanded===title&&<div className="student-menu-subitems">{items.map(({label,icon:SubIcon})=><button key={label} onClick={()=>label==="Theme"?setDark(!dark):label==="Language"?setLanguage(language==="English"?"Hindi":"English"):label==="Logout"?getBrowserSupabase().auth.signOut().then(()=>router.replace("/student/login")):openPage(label)}><SubIcon size={16}/><span>{label}</span>{label==="Theme"&&<small>{dark?"Dark":"Light"}</small>}{label==="Language"&&<small>{language}</small>}<ChevronRight size={15}/></button>)}</div>}
     </section>)}</div>
    <div className="student-menu-footer"><span>SPIDY PHYSICAL LIBRARY</span><Link href="/" onClick={()=>setDrawer(false)}>← Back to Public Website</Link></div>
   </aside>
  </div>}
  <style jsx global>{`
 .student-profile-trigger{display:flex;align-items:center;gap:9px;padding:5px 9px;border:1px solid var(--sline);border-radius:12px;background:var(--ssurface);color:var(--stext);cursor:pointer;text-align:left}.student-profile-trigger>span:nth-child(2){display:grid;gap:2px}.student-profile-trigger b{font-size:11px}.student-profile-trigger small{font-size:9px;color:var(--smuted)}.student-profile-trigger>.student-avatar{width:34px;height:34px}.student-drawer-profile{display:flex;align-items:center;gap:12px}.student-drawer-profile h2{font-size:16px;margin:4px 0}.student-drawer-profile span{font-size:10px;color:var(--smuted)}.student-menu-head{padding-bottom:16px;border-bottom:1px solid var(--sline);margin-bottom:12px}.student-menu-head>button{cursor:pointer}.student-accordion{display:grid;gap:7px}.student-menu-group{border:1px solid var(--sline);border-radius:10px;overflow:hidden}.student-menu-group-trigger{width:100%;min-height:48px;padding:0 12px;display:flex;align-items:center;gap:11px;border:0;background:var(--sbg);color:var(--stext);text-align:left;font-size:12px;font-weight:700;cursor:pointer}.student-menu-group-trigger>span{flex:1}.student-group-chevron{transition:transform .18s ease}.student-menu-group-trigger.expanded .student-group-chevron{transform:rotate(180deg)}.student-menu-subitems{padding:4px 8px 8px;background:var(--ssurface)}.student-menu-subitems button{width:100%;min-height:40px;padding:0 8px;display:flex;align-items:center;gap:10px;border:0;border-bottom:1px solid var(--sline);background:transparent;color:var(--stext);text-align:left;font-size:11px;cursor:pointer}.student-menu-subitems button:last-child{border-bottom:0}.student-menu-subitems button>span{flex:1}.student-menu-subitems button>small{color:var(--smuted);font-size:9px}.student-menu-footer{display:grid;gap:12px;padding:18px 2px;font-size:9px;color:var(--smuted)}.student-menu-footer a{color:#6577e6;font-size:11px}.student-profile-trigger:hover,.student-menu-group-trigger:hover,.student-menu-subitems button:hover{filter:brightness(.97)}@media(max-width:850px){.student-profile-trigger{display:none}}
 `}</style>
 </main>;
}
