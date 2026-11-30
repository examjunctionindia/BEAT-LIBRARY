"use client";
import {useEffect,useState} from "react";
import {getBrowserSupabase} from "@/lib/supabase-browser";
import Link from "next/link";
import {BookOpen,Home,Library,ClipboardCheck,Wallet,UserRound,Bell,Menu,X,ChevronDown,ChevronRight,Sun,Languages,LogOut,LockKeyhole,Settings,LifeBuoy,IdCard,FileText,Armchair,ReceiptText,CalendarCheck,MessageCircle,Phone,Mail,Send,ShieldCheck,WalletCards,Megaphone} from "lucide-react";

type Item={label:string;icon:typeof UserRound};
const groups:{title:string;icon:typeof UserRound;items:Item[]}[]=[
 {title:"Account",icon:UserRound,items:[{label:"My Profile",icon:UserRound},{label:"My ID Card",icon:IdCard},{label:"My Documents",icon:FileText},{label:"Reset Password",icon:LockKeyhole}]},
 {title:"Library Details",icon:Library,items:[{label:"My Seat & Shift",icon:Armchair},{label:"Payment History",icon:ReceiptText},{label:"Attendance History",icon:CalendarCheck}]},
 {title:"Preferences",icon:Settings,items:[{label:"Theme",icon:Sun},{label:"Language",icon:Languages},{label:"Settings & Preferences",icon:Settings}]},
 {title:"Help & Support",icon:LifeBuoy,items:[{label:"Report an Issue",icon:Send},{label:"Call Library",icon:Phone},{label:"Chat on WhatsApp",icon:MessageCircle},{label:"Send us an Email",icon:Mail}]},
 {title:"Account Action",icon:LogOut,items:[{label:"Logout",icon:LogOut}]}
];
const primary=[{name:"Home",icon:Home},{name:"My Library",icon:Library},{name:"Attendance",icon:ClipboardCheck},{name:"Payments",icon:Wallet}];
type StudentRecord={id:string;full_name:string;student_id:string;account_status:string};
type MembershipRecord={plan_name:string;start_date:string;expiry_date:string;fee_amount:number;status:string};
type HomeNotice={title:string;body:string;created_at:string};
type HomeData={student:StudentRecord|null;membership:MembershipRecord|null;seat:string;shift:string;paid:number;pending:number;notices:HomeNotice[]};
export default function StudentPreview(){
 const [drawer,setDrawer]=useState(false),[expanded,setExpanded]=useState("Account"),[page,setPage]=useState("Home"),[themeMode,setThemeMode]=useState<"System"|"Light"|"Dark">("System"),[systemDark,setSystemDark]=useState(false),[language,setLanguage]=useState("English"),[notice,setNotice]=useState(""),[noticesOpen,setNoticesOpen]=useState(false);
 const [homeData,setHomeData]=useState<HomeData|null>(null),[dataLoading,setDataLoading]=useState(true),[dataError,setDataError]=useState("");
 const student=homeData?.student??null;const membership=homeData?.membership??null;
 const studentName=student?.full_name??"Student";const studentCode=student?.student_id??"—";
 useEffect(()=>{const media=window.matchMedia("(prefers-color-scheme: dark)");const update=()=>setSystemDark(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update)},[]);
 useEffect(()=>{let alive=true;async function loadHome(){setDataLoading(true);setDataError("");try{
 const supabase=getBrowserSupabase();const {data:{user},error:userError}=await supabase.auth.getUser();if(userError||!user)throw new Error("Student session nahi mila. Dobara login karein.");
 const {data:studentRow,error:studentError}=await supabase.from("students").select("id,full_name,student_id,account_status").eq("auth_user_id",user.id).maybeSingle();if(studentError)throw studentError;if(!studentRow)throw new Error("Is login se linked student record nahi mila. Library Owner se contact karein.");
 const [{data:memberships,error:membershipError},{data:assignments,error:seatError},{data:payments,error:paymentError},{data:notices,error:noticesError}]=await Promise.all([
 supabase.from("memberships").select("plan_name,start_date,expiry_date,fee_amount,status").eq("student_id",studentRow.id).order("start_date",{ascending:false}).limit(1),
 supabase.from("seat_assignments").select("status,start_date,end_date,library_seats(seat_number),library_shifts(name,start_time,end_time)").eq("student_id",studentRow.id).eq("status","active").order("start_date",{ascending:false}).limit(1),
 supabase.from("payments").select("amount,payment_status").eq("student_id",studentRow.id).neq("payment_status","reversed"),
 supabase.from("library_notices").select("title,body,created_at").eq("status","published").in("audience",["all","students"]).order("created_at",{ascending:false}).limit(5)]);
 if(membershipError)throw membershipError;if(seatError)throw seatError;if(paymentError)throw paymentError;if(noticesError)throw noticesError;
 const m=(memberships??[])[0] as MembershipRecord|undefined;const a=(assignments??[])[0] as any;const paid=(payments??[]).reduce((sum:number,p:any)=>sum+Number(p.amount||0),0);const pending=m?Math.max(0,Number(m.fee_amount||0)-paid):0;
 if(alive)setHomeData({student:studentRow as StudentRecord,membership:m??null,seat:a?.library_seats?.seat_number??"Not assigned",shift:a?.library_shifts?.name??"Not assigned",paid,pending,notices:(notices??[]) as HomeNotice[]});
 }catch(e){if(alive)setDataError(e instanceof Error?e.message:"Student data load nahi ho paya.");}finally{if(alive)setDataLoading(false);}}loadHome();return()=>{alive=false};},[]);
 const dark=themeMode==="Dark"||(themeMode==="System"&&systemDark);
 const openPage=(label:string)=>{setPage(label);setDrawer(false)};
 const flash=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(""),2600)};
 return <main className={"student-app "+(dark?"student-dark":"")}>
  <div className="student-preview-banner"><ShieldCheck size={15}/> SPIDY PHYSICAL LIBRARY · LIVE STUDENT ACCOUNT</div>
  <header className="student-header">
   <Link href="/" className="student-brand"><span><BookOpen/></span><b>SPIDY <i>LIBRARY</i></b></Link>
   <div className="student-header-actions"><button className="student-bell" onClick={()=>openPage("Notifications")} aria-label="Notifications"><Bell/></button>
    <button className="student-profile-trigger" onClick={()=>setDrawer(true)} aria-label="Open student profile menu"><span className="student-avatar">{studentName.slice(0,1).toUpperCase()}</span><span><b>{studentName}</b><small>{studentCode}</small></span><ChevronDown size={16}/></button>
    <button className="student-menu-trigger" onClick={()=>setDrawer(true)} aria-label="Open menu"><Menu/></button>
   </div>
  </header>
  <div className="student-layout">
   <aside className="student-sidebar"><div className="student-side-caption">STUDENT SPACE</div>{primary.map(({name,icon:Icon})=><button key={name} className={page===name?"selected":""} onClick={()=>openPage(name)}><Icon size={18}/><span>{name}</span></button>)}
    <button onClick={()=>openPage("My Profile")} className={page==="My Profile"?"selected":""}><UserRound size={18}/><span>Profile</span></button>
    <div className="student-sidebar-bottom"><div className="student-avatar">{studentName.slice(0,1).toUpperCase()}</div><span><b>{studentName}</b><small>{studentCode}</small></span></div>
   </aside>
   <section className="student-main">
    <div className="student-page-heading"><div><small>SPIDY PHYSICAL LIBRARY / STUDENT</small><h1>{page}</h1><p>Your personal library space.</p></div></div>
    {notice&&<div className="student-toast" role="status">{notice}</div>}{dataError&&<div className="student-toast" role="alert">{dataError}</div>}{dataLoading&&<div className="student-muted-note">Aapka library data load ho raha hai…</div>}
    {page==="Home"&&<div className="student-home-content">
      <section className="student-welcome-card">
       <div className="student-welcome-copy"><small>YOUR STUDENT SPACE</small><h2>Welcome back!</h2><p>{studentName}</p><span className="student-id-pill"><IdCard size={14}/> Student ID · {studentCode}</span></div>
       <div className="student-welcome-avatar" aria-label="Student profile photo"><span>{studentName.slice(0,1).toUpperCase()}</span></div>
      </section>
      <section className="student-membership-card">
       <div className="student-home-card-head"><div className="student-home-icon"><WalletCards size={19}/></div><div><small>MEMBERSHIP CARD</small><h3>My Membership</h3></div><span className={"student-status "+(membership?.status==="active"&&membership.expiry_date>=new Date().toISOString().slice(0,10)?"active":"")}>{membership?(membership.expiry_date<new Date().toISOString().slice(0,10)?"Expired":membership.status==="active"?"Active":membership.status):"Not assigned"}</span></div>
       <div className="student-membership-details">
        <div><small>MEMBERSHIP STATUS</small><b>{membership?membership.plan_name+" · "+(membership.expiry_date<new Date().toISOString().slice(0,10)?"Expired":membership.status):"Not assigned"}</b></div>
        <div><small>SEAT NUMBER</small><b>{homeData?.seat??"—"}</b></div>
        <div><small>SHIFT</small><b>{homeData?.shift??"—"}</b></div>
       </div>
      </section>
      <section className="student-payment-card">
       <div className="student-home-card-head"><div className="student-home-icon payment"><Wallet size={19}/></div><div><small>PAYMENT SUMMARY</small><h3>Payment Status</h3></div></div>
       <div className="student-payment-status"><span className="student-payment-dot"></span><b>₹{(homeData?.paid??0).toLocaleString("en-IN")} Paid</b><span className={"student-status "+((homeData?.pending??0)>0?"":"paid")}>{dataLoading?"Loading…":`₹${(homeData?.pending??0).toLocaleString("en-IN")} Pending`}</span></div>
      </section>
      <section className={"student-notices-card "+(noticesOpen?"open":"")}>
       <button className="student-notices-toggle" onClick={()=>setNoticesOpen(v=>!v)} aria-expanded={noticesOpen} aria-controls="student-notices-list">
        <span className="student-home-icon notices"><Megaphone size={19}/></span><span className="student-notices-title">Notices</span><ChevronDown className="student-notices-chevron" size={19}/>
       </button>
       {noticesOpen&&<div className="student-notices-list" id="student-notices-list">{(homeData?.notices??[]).map(item=><article className="student-notice-item" key={item.title+item.created_at}><div><b>{item.title}</b><small>{new Date(item.created_at).toLocaleDateString("en-IN")}</small></div><p>{item.body}</p></article>)}{!dataLoading&&(homeData?.notices??[]).length===0&&<p className="student-muted-note">Abhi koi published notice nahi hai.</p>}</div>}
      </section>
    </div>}
    {page!=="Home"&&<article className="student-panel"><div className="student-section-title"><div><small>STUDENT ACCOUNT</small><h2>{page}</h2></div></div><p className="student-muted-note">This is a frontend preview. Real student information and actions will be connected after authentication and database setup.</p></article>}
   </section>
  </div>
  <nav className="student-bottom-nav">{primary.map(({name,icon:Icon})=><button key={name} className={page===name?"active":""} onClick={()=>openPage(name)}><Icon size={19}/><span>{name}</span></button>)}</nav>
  {drawer&&<div className="student-menu-layer" onClick={()=>setDrawer(false)}>
   <aside className="student-menu-panel" role="dialog" aria-modal="true" aria-label="Student profile menu" onClick={e=>e.stopPropagation()}>
    <div className="student-menu-head"><div className="student-drawer-profile"><div className="student-avatar large">AS</div><div><small>STUDENT ACCOUNT</small><h2>{studentName}</h2><span>Library ID · LIB001</span></div></div><button onClick={()=>setDrawer(false)} aria-label="Close menu"><X/></button></div>
    <div className="student-menu-items student-accordion">{groups.map(({title,icon:Icon,items})=><section className="student-menu-group" key={title}>
      <button className={"student-menu-group-trigger "+(expanded===title?"expanded":"")} onClick={()=>setExpanded(expanded===title?"":title)} aria-expanded={expanded===title}><Icon size={19}/><span>{title}</span><ChevronDown className="student-group-chevron" size={17}/></button>
      {expanded===title&&<div className="student-menu-subitems">{items.map(({label,icon:SubIcon})=><div className="student-menu-subitem-wrap" key={label}><button onClick={()=>label==="Language"?setLanguage(language==="English"?"Hindi":"English"):label==="Logout"?flash("Preview mode: no active session to log out."):label==="Theme"?undefined:openPage(label)}><SubIcon size={16}/><span>{label}</span>{label==="Language"&&<small>{language}</small>}{label!=="Theme"&&<ChevronRight size={15}/>}</button>{label==="Theme"&&<div className="student-theme-options" role="group" aria-label="Choose theme">{(["Light","Dark","System"] as const).map(mode=><button key={mode} type="button" className={themeMode===mode?"chosen":""} aria-pressed={themeMode===mode} onClick={()=>setThemeMode(mode)}>{mode}{themeMode===mode&&<span>✓</span>}</button>)}</div>}</div>)}</div>}
     </section>)}</div>
    <div className="student-menu-footer"><span>SPIDY PHYSICAL LIBRARY</span><Link href="/" onClick={()=>setDrawer(false)}>← Back to Public Website</Link></div>
   </aside>
  </div>}
  <style jsx global>{`
 .student-home-content{display:grid;gap:16px;max-width:980px}.student-welcome-card{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:25px 28px;border:1px solid var(--sline);border-radius:18px;background:linear-gradient(115deg,var(--ssurface),var(--sbg));box-shadow:0 10px 30px rgba(24,43,75,.045)}.student-welcome-copy>small,.student-home-card-head small{font-size:9px;font-weight:800;letter-spacing:1.4px;color:var(--smuted)}.student-welcome-copy h2{margin:8px 0 4px;font-size:25px;letter-spacing:-.6px;color:var(--stext)}.student-welcome-copy p{margin:0 0 12px;font-size:13px;font-weight:650;color:var(--stext)}.student-id-pill{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border-radius:8px;background:var(--sbg);color:var(--smuted);font-size:10px;font-weight:650}.student-welcome-avatar{width:72px;height:72px;flex:0 0 72px;display:grid;place-items:center;border:3px solid var(--ssurface);border-radius:50%;background:#e9edff;color:#586be7;box-shadow:0 0 0 1px var(--sline)}.student-membership-card,.student-payment-card,.student-notices-card{padding:19px 21px;border:1px solid var(--sline);border-radius:16px;background:var(--ssurface);box-shadow:0 8px 26px rgba(24,43,75,.035)}.student-home-card-head{display:flex;align-items:center;gap:11px}.student-home-card-head>div:nth-child(2){flex:1}.student-home-card-head h3{margin:4px 0 0;font-size:14px;color:var(--stext)}.student-home-icon{width:39px;height:39px;display:grid;place-items:center;border-radius:11px;background:#eef0ff;color:#586be7}.student-home-icon.payment{background:#eaf8f1;color:#258b68}.student-home-icon.notices{background:#fff4e6;color:#bb7b25}.student-status{display:inline-flex;align-items:center;padding:6px 10px;border-radius:20px;font-size:10px;font-weight:750}.student-status.active,.student-status.paid{background:#e8f7ef;color:#21845f}.student-membership-details{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px;padding-top:17px;border-top:1px solid var(--sline)}.student-membership-details>div{display:grid;gap:7px}.student-membership-details small{font-size:8px;letter-spacing:1px;color:var(--smuted);font-weight:750}.student-membership-details b{font-size:13px;color:var(--stext)}.student-payment-status{display:flex;align-items:center;gap:9px;margin-top:17px;padding:13px 14px;border-radius:10px;background:var(--sbg)}.student-payment-status>b{font-size:13px;color:var(--stext)}.student-payment-dot{width:8px;height:8px;border-radius:50%;background:#2ca879}.student-payment-status .student-status{margin-left:auto}.student-notices-card{padding:0;overflow:hidden}.student-notices-toggle{width:100%;min-height:72px;display:flex;align-items:center;gap:12px;padding:14px 19px;border:0;background:transparent;color:var(--stext);text-align:left;cursor:pointer}.student-notices-title{flex:1;font-size:14px;font-weight:750}.student-notices-chevron{color:var(--smuted);transition:transform .2s ease}.student-notices-card.open .student-notices-chevron{transform:rotate(180deg)}.student-notices-list{padding:0 19px 14px}.student-notice-item{padding:13px 0;border-top:1px solid var(--sline)}.student-notice-item>div{display:flex;align-items:center;justify-content:space-between;gap:12px}.student-notice-item b{font-size:12px;color:var(--stext)}.student-notice-item small{font-size:9px;color:var(--smuted)}.student-notice-item p{margin:7px 0 0;font-size:11px;line-height:1.6;color:var(--smuted)}.student-profile-trigger{display:flex;align-items:center;gap:9px;padding:5px 9px;border:1px solid var(--sline);border-radius:12px;background:var(--ssurface);color:var(--stext);cursor:pointer;text-align:left}.student-profile-trigger>span:nth-child(2){display:grid;gap:2px}.student-profile-trigger b{font-size:11px}.student-profile-trigger small{font-size:9px;color:var(--smuted)}.student-profile-trigger>.student-avatar{width:34px;height:34px}.student-drawer-profile{display:flex;align-items:center;gap:12px}.student-drawer-profile h2{font-size:16px;margin:4px 0}.student-drawer-profile span{font-size:10px;color:var(--smuted)}.student-menu-head{padding-bottom:16px;border-bottom:1px solid var(--sline);margin-bottom:12px}.student-menu-head>button{cursor:pointer}.student-accordion{display:grid;gap:7px}.student-menu-group{border:1px solid var(--sline);border-radius:10px;overflow:hidden}.student-menu-group-trigger{width:100%;min-height:48px;padding:0 12px;display:flex;align-items:center;gap:11px;border:0;background:var(--sbg);color:var(--stext);text-align:left;font-size:12px;font-weight:700;cursor:pointer}.student-menu-group-trigger>span{flex:1}.student-group-chevron{transition:transform .18s ease}.student-menu-group-trigger.expanded .student-group-chevron{transform:rotate(180deg)}.student-menu-subitems{padding:4px 8px 8px;background:var(--ssurface)}.student-menu-subitems button{width:100%;min-height:40px;padding:0 8px;display:flex;align-items:center;gap:10px;border:0;border-bottom:1px solid var(--sline);background:transparent;color:var(--stext);text-align:left;font-size:11px;cursor:pointer}.student-menu-subitems button:last-child{border-bottom:0}.student-menu-subitems button>span{flex:1}.student-menu-subitems button>small{color:var(--smuted);font-size:9px}.student-theme-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px;background:var(--ssurface)}.student-theme-options button{min-height:34px;display:flex;align-items:center;justify-content:center;gap:4px;border:1px solid var(--sline);border-radius:8px;background:var(--sbg);color:var(--stext);font-size:10px;font-weight:650;cursor:pointer}.student-theme-options button.chosen{border-color:#6577e6;background:#eef0ff;color:#4f60ce}.student-menu-footer{display:grid;gap:12px;padding:18px 2px;font-size:9px;color:var(--smuted)}.student-menu-footer a{color:#6577e6;font-size:11px}.student-profile-trigger:hover,.student-menu-group-trigger:hover,.student-menu-subitems button:hover{filter:brightness(.97)}@media(max-width:850px){.student-profile-trigger{display:none}}@media(max-width:600px){.student-home-content{gap:12px}.student-welcome-card{padding:20px 17px}.student-welcome-copy h2{font-size:22px}.student-welcome-avatar{width:60px;height:60px;flex-basis:60px}.student-membership-card,.student-payment-card{padding:16px}.student-membership-details{gap:8px}.student-membership-details small{font-size:7px;letter-spacing:.6px}.student-membership-details b{font-size:12px}.student-payment-status{padding:11px}.student-payment-status .student-status{font-size:9px}}
 `}</style>
 </main>;
}
