"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {getBrowserSupabase} from "@/lib/supabase-browser";
import {BookOpen,Home,Library,ClipboardCheck,Wallet,UserRound,Bell,Menu,X,ChevronDown,ChevronRight,Sun,Languages,LogOut,LockKeyhole,Settings,LifeBuoy,IdCard,FileText,Armchair,ReceiptText,CalendarCheck,MessageCircle,Phone,Mail,Send,ShieldCheck,WalletCards,Megaphone} from "lucide-react";
import {libraryApi} from "@/lib/library-api";
type StudentData={student_id?:string;full_name?:string;account_status?:string};
type MembershipData={plan_name?:string;status?:string;expiry_date?:string;fee_amount?:number};
type AssignmentData={seat_id?:string;shift_id?:string;status?:string};
type PaymentData={amount?:number;payment_status?:string;paid_at?:string;receipt_number?:string};
type NoticeData={title?:string;body?:string;publish_at?:string};
type AttendanceData={attendance_date?:string;status?:string;note?:string};

type Item={label:string;icon:typeof UserRound};
const groups:{title:string;icon:typeof UserRound;items:Item[]}[]=[
 {title:"Account",icon:UserRound,items:[{label:"My Profile",icon:UserRound},{label:"My ID Card",icon:IdCard},{label:"My Documents",icon:FileText},{label:"Reset Password",icon:LockKeyhole}]},
 {title:"Library Details",icon:Library,items:[{label:"My Seat & Shift",icon:Armchair},{label:"Payment History",icon:ReceiptText},{label:"Attendance History",icon:CalendarCheck}]},
 {title:"Preferences",icon:Settings,items:[{label:"Theme",icon:Sun},{label:"Language",icon:Languages},{label:"Settings & Preferences",icon:Settings}]},
 {title:"Help & Support",icon:LifeBuoy,items:[{label:"Report an Issue",icon:Send},{label:"Call Library",icon:Phone},{label:"Chat on WhatsApp",icon:MessageCircle},{label:"Send us an Email",icon:Mail}]},
 {title:"Account Action",icon:LogOut,items:[{label:"Logout",icon:LogOut}]}
];
const primary=[{name:"Home",icon:Home},{name:"My Library",icon:Library},{name:"Attendance",icon:ClipboardCheck},{name:"Payments",icon:Wallet}];
const sampleNotices=[
 {title:"Library timing update",date:"Today",body:"Please check the library opening hours and your assigned shift before visiting."},
 {title:"Membership reminder",date:"Yesterday",body:"Keep your membership active to continue using your assigned seat and shift."}
];
export default function StudentPreview(){
 const router=useRouter();
 const [drawer,setDrawer]=useState(false),[expanded,setExpanded]=useState("Account"),[page,setPage]=useState("Home"),[themeMode,setThemeMode]=useState<"System"|"Light"|"Dark">("System"),[systemDark,setSystemDark]=useState(false),[language,setLanguage]=useState("English"),[notice,setNotice]=useState(""),[noticesOpen,setNoticesOpen]=useState(false);
 const [student,setStudent]=useState<StudentData|null>(null),[membership,setMembership]=useState<MembershipData|null>(null),[assignment,setAssignment]=useState<AssignmentData|null>(null),[payments,setPayments]=useState<PaymentData[]>([]),[attendance,setAttendance]=useState<AttendanceData[]>([]),[notices,setNotices]=useState<NoticeData[]>([]),[dbLoading,setDbLoading]=useState(true),[dbError,setDbError]=useState("");
 useEffect(()=>{let active=true;(async()=>{try{const [s,m,a,p,n,at]=await Promise.all([libraryApi<StudentData>({resource:"students"}),libraryApi<MembershipData>({resource:"memberships"}),libraryApi<AssignmentData>({resource:"assignments"}),libraryApi<PaymentData>({resource:"payments"}),libraryApi<NoticeData>({resource:"notices"}),libraryApi<AttendanceData>({resource:"attendance"})]);if(!active)return;setStudent(s[0]||null);setMembership(m[0]||null);setAssignment(a[0]||null);setPayments(p);setNotices(n);setAttendance(at);}catch(e){if(active)setDbError(e instanceof Error?e.message:"Unable to load student information");}finally{if(active)setDbLoading(false)}})();return()=>{active=false}},[]);

 useEffect(()=>{const media=window.matchMedia("(prefers-color-scheme: dark)");const update=()=>setSystemDark(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update)},[]);
 const dark=themeMode==="Dark"||(themeMode==="System"&&systemDark);
 const openPage=(label:string)=>{const route=label==="Payment History"?"Payments":label==="Attendance History"?"Attendance":label==="My Seat & Shift"?"My Library":label;setPage(route);setDrawer(false)};
 const logout=async()=>{await getBrowserSupabase().auth.signOut();router.replace("/student/login");};
 const flash=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(""),2600)};
 return <main className={"student-app "+(dark?"student-dark":"")}>
  <div className="student-preview-banner"><ShieldCheck size={15}/> STUDENT ACCOUNT · Supabase database connected</div>
  <header className="student-header">
   <Link href="/" className="student-brand"><span><BookOpen/></span><b>SPIDY <i>LIBRARY</i></b></Link>
   <div className="student-header-actions"><button className="student-bell" onClick={()=>openPage("Notifications")} aria-label="Notifications"><Bell/></button>
    <button className="student-profile-trigger" onClick={()=>setDrawer(true)} aria-label="Open student profile menu"><span className="student-avatar">AS</span><span><b>{student?.full_name||"Student"}</b><small>{student?.student_id||"—"}</small></span><ChevronDown size={16}/></button>
    <button className="student-menu-trigger" onClick={()=>setDrawer(true)} aria-label="Open menu"><Menu/></button>
   </div>
  </header>
  <div className="student-layout">
   <aside className="student-sidebar"><div className="student-side-caption">STUDENT SPACE</div>{primary.map(({name,icon:Icon})=><button key={name} className={page===name?"selected":""} onClick={()=>openPage(name)}><Icon size={18}/><span>{name}</span></button>)}
    <button onClick={()=>openPage("My Profile")} className={page==="My Profile"?"selected":""}><UserRound size={18}/><span>Profile</span></button>
    <div className="student-sidebar-bottom"><div className="student-avatar">{(student?.full_name||"S").slice(0,1).toUpperCase()}</div><span><b>{student?.full_name||"Student"}</b><small>{student?.student_id||"—"}</small></span></div>
   </aside>
   <section className="student-main">
    <div className="student-page-heading"><div><small>SPIDY PHYSICAL LIBRARY / STUDENT</small><h1>{page}</h1><p>Your personal library space.</p></div></div>{dbLoading&&<p className="student-muted-note">Loading your library records…</p>}{dbError&&<p className="student-muted-note" role="alert">{dbError}</p>}
    {notice&&<div className="student-toast" role="status">{notice}</div>}
    {page==="Home"&&<div className="student-home-content">
      <section className="student-welcome-card">
       <div className="student-welcome-copy"><small>YOUR STUDENT SPACE</small><h2>Welcome back!</h2><p>{student?.full_name||"Student"}</p><span className="student-id-pill"><IdCard size={14}/> Student ID · {student?.student_id||"—"}</span></div>
       <div className="student-welcome-avatar" aria-label="Sample student profile photo"><UserRound size={34}/></div>
      </section>
      <section className="student-membership-card">
       <div className="student-home-card-head"><div className="student-home-icon"><WalletCards size={19}/></div><div><small>MEMBERSHIP CARD</small><h3>My Membership</h3></div><span className="student-status active">{membership?.status||"Not assigned"}</span></div>
       <div className="student-membership-details">
        <div><small>MEMBERSHIP STATUS</small><b>{membership?.status||student?.account_status||"Not assigned"}</b></div>
        <div><small>SEAT NUMBER</small><b>{assignment?.seat_id||"Not assigned"}</b></div>
        <div><small>SHIFT NUMBER</small><b>{assignment?.shift_id||"Not assigned"}</b></div>
       </div>
      </section>
      <section className="student-payment-card">
       <div className="student-home-card-head"><div className="student-home-icon payment"><Wallet size={19}/></div><div><small>PAYMENT SUMMARY</small><h3>Payment Status</h3></div></div>
       <div className="student-payment-status"><span className="student-payment-dot"></span><b>{payments.length?payments[0].payment_status:"No payment yet"}</b><span className="student-status paid">{payments.length?"Latest payment ₹"+payments[0].amount:"No payment record"}</span></div>
      </section>
      <section className={"student-notices-card "+(noticesOpen?"open":"")}>
       <button className="student-notices-toggle" onClick={()=>setNoticesOpen(v=>!v)} aria-expanded={noticesOpen} aria-controls="student-notices-list">
        <span className="student-home-icon notices"><Megaphone size={19}/></span><span className="student-notices-title">Notices</span><ChevronDown className="student-notices-chevron" size={19}/>
       </button>
       {noticesOpen&&<div className="student-notices-list" id="student-notices-list">{notices.map((item,i)=><article className="student-notice-item" key={item.title}><div><b>{item.title}</b><small>{item.publish_at?new Date(item.publish_at).toLocaleDateString("en-IN"):""}</small></div><p>{item.body}</p></article>)}{notices.length===0&&<p className="student-muted-note">No current notices.</p>}</div>}
      </section>
    </div>}
    {page!=="Home"&&<article className="student-panel"><div className="student-section-title"><div><small>STUDENT ACCOUNT</small><h2>{page}</h2></div></div>
      {page==="My Profile"&&<div className="student-record-list"><p><b>Library ID</b><span>{student?.student_id||"—"}</span></p><p><b>Name</b><span>{student?.full_name||"—"}</span></p><p><b>Account status</b><span>{student?.account_status||"—"}</span></p></div>}
      {(page==="My Library"||page==="My Seat & Shift")&&<div className="student-record-list"><p><b>Membership</b><span>{membership?.plan_name||"Not assigned"}</span></p><p><b>Expiry</b><span>{membership?.expiry_date||"—"}</span></p><p><b>Seat ID</b><span>{assignment?.seat_id||"Not assigned"}</span></p><p><b>Shift ID</b><span>{assignment?.shift_id||"Not assigned"}</span></p></div>}
      {page==="Attendance"&&<div className="student-record-list">{attendance.map((x,i)=><p key={i}><b>{x.attendance_date||"—"}</b><span>{x.status||"—"}</span></p>)}{attendance.length===0&&<p>No attendance records yet.</p>}</div>}
      {page==="Payments"&&<div className="student-record-list">{payments.map((x,i)=><p key={i}><b>{x.receipt_number||x.paid_at||"Payment"}</b><span>₹{x.amount||0} · {x.payment_status||"—"}</span></p>)}{payments.length===0&&<p>No payment records yet.</p>}</div>}
      {page==="Notifications"&&<div className="student-record-list">{notices.map((x,i)=><p key={i}><b>{x.title||"Notice"}</b><span>{x.body||""}</span></p>)}{notices.length===0&&<p>No new notices.</p>}</div>}
      {!["My Profile","My Library","My Seat & Shift","Attendance","Payments","Notifications"].includes(page)&&<p className="student-muted-note">This feature is being connected to the library database. Contact the library team if you need assistance.</p>}
    </article>}
   </section>
  </div>
  <nav className="student-bottom-nav">{primary.map(({name,icon:Icon})=><button key={name} className={page===name?"active":""} onClick={()=>openPage(name)}><Icon size={19}/><span>{name}</span></button>)}</nav>
  {drawer&&<div className="student-menu-layer" onClick={()=>setDrawer(false)}>
   <aside className="student-menu-panel" role="dialog" aria-modal="true" aria-label="Student profile menu" onClick={e=>e.stopPropagation()}>
    <div className="student-menu-head"><div className="student-drawer-profile"><div className="student-avatar large">{(student?.full_name||"S").slice(0,1).toUpperCase()}</div><div><small>STUDENT ACCOUNT</small><h2>{student?.full_name||"Student"}</h2><span>Library ID · {student?.student_id||"—"}</span></div></div><button onClick={()=>setDrawer(false)} aria-label="Close menu"><X/></button></div>
    <div className="student-menu-items student-accordion">{groups.map(({title,icon:Icon,items})=><section className="student-menu-group" key={title}>
      <button className={"student-menu-group-trigger "+(expanded===title?"expanded":"")} onClick={()=>setExpanded(expanded===title?"":title)} aria-expanded={expanded===title}><Icon size={19}/><span>{title}</span><ChevronDown className="student-group-chevron" size={17}/></button>
      {expanded===title&&<div className="student-menu-subitems">{items.map(({label,icon:SubIcon})=><div className="student-menu-subitem-wrap" key={label}><button onClick={()=>label==="Language"?setLanguage(language==="English"?"Hindi":"English"):label==="Logout"?void logout():label==="Theme"?undefined:openPage(label)}><SubIcon size={16}/><span>{label}</span>{label==="Language"&&<small>{language}</small>}{label!=="Theme"&&<ChevronRight size={15}/>}</button>{label==="Theme"&&<div className="student-theme-options" role="group" aria-label="Choose theme">{(["Light","Dark","System"] as const).map(mode=><button key={mode} type="button" className={themeMode===mode?"chosen":""} aria-pressed={themeMode===mode} onClick={()=>setThemeMode(mode)}>{mode}{themeMode===mode&&<span>✓</span>}</button>)}</div>}</div>)}</div>}
     </section>)}</div>
    <div className="student-menu-footer"><span>SPIDY PHYSICAL LIBRARY</span><Link href="/" onClick={()=>setDrawer(false)}>← Back to Public Website</Link></div>
   </aside>
  </div>}
  <style jsx global>{`
 .student-home-content{display:grid;gap:16px;max-width:980px}.student-welcome-card{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:25px 28px;border:1px solid var(--sline);border-radius:18px;background:linear-gradient(115deg,var(--ssurface),var(--sbg));box-shadow:0 10px 30px rgba(24,43,75,.045)}.student-welcome-copy>small,.student-home-card-head small{font-size:9px;font-weight:800;letter-spacing:1.4px;color:var(--smuted)}.student-welcome-copy h2{margin:8px 0 4px;font-size:25px;letter-spacing:-.6px;color:var(--stext)}.student-welcome-copy p{margin:0 0 12px;font-size:13px;font-weight:650;color:var(--stext)}.student-id-pill{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border-radius:8px;background:var(--sbg);color:var(--smuted);font-size:10px;font-weight:650}.student-welcome-avatar{width:72px;height:72px;flex:0 0 72px;display:grid;place-items:center;border:3px solid var(--ssurface);border-radius:50%;background:#e9edff;color:#586be7;box-shadow:0 0 0 1px var(--sline)}.student-membership-card,.student-payment-card,.student-notices-card{padding:19px 21px;border:1px solid var(--sline);border-radius:16px;background:var(--ssurface);box-shadow:0 8px 26px rgba(24,43,75,.035)}.student-home-card-head{display:flex;align-items:center;gap:11px}.student-home-card-head>div:nth-child(2){flex:1}.student-home-card-head h3{margin:4px 0 0;font-size:14px;color:var(--stext)}.student-home-icon{width:39px;height:39px;display:grid;place-items:center;border-radius:11px;background:#eef0ff;color:#586be7}.student-home-icon.payment{background:#eaf8f1;color:#258b68}.student-home-icon.notices{background:#fff4e6;color:#bb7b25}.student-status{display:inline-flex;align-items:center;padding:6px 10px;border-radius:20px;font-size:10px;font-weight:750}.student-status.active,.student-status.paid{background:#e8f7ef;color:#21845f}.student-membership-details{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px;padding-top:17px;border-top:1px solid var(--sline)}.student-membership-details>div{display:grid;gap:7px}.student-membership-details small{font-size:8px;letter-spacing:1px;color:var(--smuted);font-weight:750}.student-membership-details b{font-size:13px;color:var(--stext)}.student-payment-status{display:flex;align-items:center;gap:9px;margin-top:17px;padding:13px 14px;border-radius:10px;background:var(--sbg)}.student-payment-status>b{font-size:13px;color:var(--stext)}.student-payment-dot{width:8px;height:8px;border-radius:50%;background:#2ca879}.student-payment-status .student-status{margin-left:auto}.student-notices-card{padding:0;overflow:hidden}.student-notices-toggle{width:100%;min-height:72px;display:flex;align-items:center;gap:12px;padding:14px 19px;border:0;background:transparent;color:var(--stext);text-align:left;cursor:pointer}.student-notices-title{flex:1;font-size:14px;font-weight:750}.student-notices-chevron{color:var(--smuted);transition:transform .2s ease}.student-notices-card.open .student-notices-chevron{transform:rotate(180deg)}.student-notices-list{padding:0 19px 14px}.student-notice-item{padding:13px 0;border-top:1px solid var(--sline)}.student-notice-item>div{display:flex;align-items:center;justify-content:space-between;gap:12px}.student-notice-item b{font-size:12px;color:var(--stext)}.student-notice-item small{font-size:9px;color:var(--smuted)}.student-notice-item p{margin:7px 0 0;font-size:11px;line-height:1.6;color:var(--smuted)}.student-profile-trigger{display:flex;align-items:center;gap:9px;padding:5px 9px;border:1px solid var(--sline);border-radius:12px;background:var(--ssurface);color:var(--stext);cursor:pointer;text-align:left}.student-profile-trigger>span:nth-child(2){display:grid;gap:2px}.student-profile-trigger b{font-size:11px}.student-profile-trigger small{font-size:9px;color:var(--smuted)}.student-profile-trigger>.student-avatar{width:34px;height:34px}.student-drawer-profile{display:flex;align-items:center;gap:12px}.student-drawer-profile h2{font-size:16px;margin:4px 0}.student-drawer-profile span{font-size:10px;color:var(--smuted)}.student-menu-head{padding-bottom:16px;border-bottom:1px solid var(--sline);margin-bottom:12px}.student-menu-head>button{cursor:pointer}.student-accordion{display:grid;gap:7px}.student-menu-group{border:1px solid var(--sline);border-radius:10px;overflow:hidden}.student-menu-group-trigger{width:100%;min-height:48px;padding:0 12px;display:flex;align-items:center;gap:11px;border:0;background:var(--sbg);color:var(--stext);text-align:left;font-size:12px;font-weight:700;cursor:pointer}.student-menu-group-trigger>span{flex:1}.student-group-chevron{transition:transform .18s ease}.student-menu-group-trigger.expanded .student-group-chevron{transform:rotate(180deg)}.student-menu-subitems{padding:4px 8px 8px;background:var(--ssurface)}.student-menu-subitems button{width:100%;min-height:40px;padding:0 8px;display:flex;align-items:center;gap:10px;border:0;border-bottom:1px solid var(--sline);background:transparent;color:var(--stext);text-align:left;font-size:11px;cursor:pointer}.student-menu-subitems button:last-child{border-bottom:0}.student-menu-subitems button>span{flex:1}.student-menu-subitems button>small{color:var(--smuted);font-size:9px}.student-theme-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px;background:var(--ssurface)}.student-theme-options button{min-height:34px;display:flex;align-items:center;justify-content:center;gap:4px;border:1px solid var(--sline);border-radius:8px;background:var(--sbg);color:var(--stext);font-size:10px;font-weight:650;cursor:pointer}.student-theme-options button.chosen{border-color:#6577e6;background:#eef0ff;color:#4f60ce}.student-menu-footer{display:grid;gap:12px;padding:18px 2px;font-size:9px;color:var(--smuted)}.student-menu-footer a{color:#6577e6;font-size:11px}.student-profile-trigger:hover,.student-menu-group-trigger:hover,.student-menu-subitems button:hover{filter:brightness(.97)}@media(max-width:850px){.student-profile-trigger{display:none}}@media(max-width:600px){.student-home-content{gap:12px}.student-welcome-card{padding:20px 17px}.student-welcome-copy h2{font-size:22px}.student-welcome-avatar{width:60px;height:60px;flex-basis:60px}.student-membership-card,.student-payment-card{padding:16px}.student-membership-details{gap:8px}.student-membership-details small{font-size:7px;letter-spacing:.6px}.student-membership-details b{font-size:12px}.student-payment-status{padding:11px}.student-payment-status .student-status{font-size:9px}}
 .student-record-list{display:grid;gap:0}.student-record-list p{display:flex;justify-content:space-between;gap:14px;padding:13px 0;border-bottom:1px solid var(--sline);font-size:12px;color:var(--stext)}.student-record-list p b{font-weight:700}.student-record-list p span{color:var(--smuted);text-align:right;overflow-wrap:anywhere}
 `}</style>
 </main>;
}
