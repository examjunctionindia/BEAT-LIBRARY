"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity, Armchair, ArrowLeft, BookOpen, CalendarDays, ChevronRight,
  ClipboardCheck, Download, FileBarChart, LayoutDashboard, LifeBuoy, Menu,
  Moon, Plus, Search, Settings, ShieldCheck, Sun, Users, Wallet, X, Bell,
  UserCog, GraduationCap, PanelLeftClose, PanelLeftOpen, Languages, Sparkles
} from "lucide-react";

type Props = { role: "Owner" | "Staff" };
type MenuItem = readonly [string, typeof LayoutDashboard];

const owner: MenuItem[] = [
  ["Overview", LayoutDashboard], ["Students", Users], ["Memberships", GraduationCap],
  ["Seats & Shifts", Armchair], ["Attendance", ClipboardCheck], ["Payments", Wallet],
  ["Staff Management", UserCog], ["Reports", FileBarChart], ["Calendar", CalendarDays],
  ["Notices", Bell], ["Help & Reports", LifeBuoy], ["Security Centre", ShieldCheck],
  ["System Health", Activity], ["Backup & Restore", Download], ["Settings", Settings]
];
const ownerOnly = new Set(["Staff Management", "Security Centre", "System Health", "Backup & Restore", "Settings"]);
const subs: Record<string, string[]> = {
  Students: ["All Students", "Add Admission", "Student Profile", "ID Card Generator", "Deleted Students"],
  Memberships: ["Membership Plans", "Active Memberships", "Renewals", "Expiry Reminders"],
  "Seats & Shifts": ["Seat Overview", "Shift Management", "Seat Assignment", "Date-wise Seat Map"],
  Attendance: ["Mark Attendance", "Daily Register", "Monthly Reports", "Attendance Corrections"],
  Payments: ["Collect Payment", "Payment History", "Pending Fees", "Receipts"],
  "Staff Management": ["Staff Directory", "Add Staff", "Roles & Permissions", "Sessions", "Staff Activity"],
  Reports: ["Admissions Report", "Collection Report", "Attendance Report", "Membership Report", "Seat Occupancy"],
  Calendar: ["Admissions", "Payments", "Attendance", "Membership Expiry"],
  Notices: ["Public Notices", "Create Notice", "Notice History"],
  "Help & Reports": ["Issue Reports", "Suggestions", "Replies & Resolution"],
  "Security Centre": ["Login Attempts", "Device Alerts", "Session Controls", "Security Settings"],
  "System Health": ["Website Status", "Database Status", "Storage", "Backup Status", "Performance"],
  "Backup & Restore": ["Create Backup", "Backup History", "Restore Point", "Restore Confirmation"],
  Settings: ["Library Profile", "General Preferences", "Language & Theme", "Dashboard Preferences", "Maintenance Mode", "Data Settings"]
};
const hindi: Record<string, string> = {
  Overview: "डैशबोर्ड", Students: "छात्र", Memberships: "सदस्यता", "Seats & Shifts": "सीट और शिफ्ट",
  Attendance: "उपस्थिति", Payments: "भुगतान", "Staff Management": "स्टाफ प्रबंधन", Reports: "रिपोर्ट",
  Calendar: "कैलेंडर", Notices: "सूचनाएँ", "Help & Reports": "सहायता और रिपोर्ट",
  "Security Centre": "सुरक्षा केंद्र", "System Health": "सिस्टम स्थिति", "Backup & Restore": "बैकअप और रीस्टोर",
  Settings: "सेटिंग्स", "Add Admission": "नया प्रवेश", "Collect Payment": "भुगतान लें",
  "Mark Attendance": "उपस्थिति दर्ज करें", "Create Notice": "सूचना बनाएँ", "View Reports": "रिपोर्ट देखें",
  "Manage Staff": "स्टाफ प्रबंधित करें", "Public Website": "पब्लिक वेबसाइट", "Daily operations": "दैनिक कार्य",
  "QUICK ACTIONS": "त्वरित कार्य", "SYSTEM STATUS": "सिस्टम स्थिति"
};

export default function ManagementPanel({ role }: Props) {
  const [active, setActive] = useState("Overview");
  const [sub, setSub] = useState("");
  const [dark, setDark] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hindiMode, setHindiMode] = useState(false);
  const [form, setForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [splash, setSplash] = useState(true);
  const menu = role === "Owner" ? owner : owner.filter(([label]) => !ownerOnly.has(label));
  const label = (value: string) => hindiMode ? (hindi[value] || value) : value;

  useEffect(() => {
    const timer = window.setTimeout(() => setSplash(false), 1050);
    return () => window.clearTimeout(timer);
  }, []);

  const openSection = (value: string) => {
    setActive(value);
    setSub("");
    setMobile(false);
  };
  const quickItems = role === "Owner"
    ? [["Overview", LayoutDashboard], ["Students", Users], ["Attendance", ClipboardCheck], ["Payments", Wallet]] as const
    : [["Overview", LayoutDashboard], ["Students", Users], ["Attendance", ClipboardCheck], ["Payments", Wallet]] as const;

  return (
    <main className={`mgmt selection-workspace ${dark ? "dark" : ""} ${collapsed ? "sidebar-collapsed" : ""}`}>
      {splash && <div className="workspace-splash" aria-label="Loading SPIDY workspace">
        <div className="splash-mark"><BookOpen size={29}/></div>
        <b>SPIDY <span>LIBRARY</span></b>
        <small>YOUR SPACE. YOUR FOCUS.</small>
        <i />
      </div>}
      {mobile && <button className="mgmt-backdrop" aria-label="Close navigation" onClick={() => setMobile(false)} />}
      <aside className={`mgmt-side ${mobile ? "open" : ""}`}>
        <div className="mgmt-side-top">
          <Link href="/" className="mgmt-brand"><span className="mgmt-brand-icon"><BookOpen/></span><span className="mgmt-brand-text">SPIDY <i>LIBRARY</i></span></Link>
          <button className="desktop-collapse" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}
          </button>
        </div>
        <small className="mgmt-caption">{role.toUpperCase()} WORKSPACE</small>
        <nav aria-label="Management navigation">
          {menu.map(([name, Icon]) => <button title={collapsed ? label(name) : undefined} className={active === name ? "chosen" : ""} key={name} onClick={() => openSection(name)}>
            <Icon size={18}/><span>{label(name)}</span>{active === name && <i className="nav-indicator"/>}
          </button>)}
        </nav>
        <Link href="/" className="back-public"><ArrowLeft size={15}/><span>{label("Public Website")}</span></Link>
      </aside>

      <section className="mgmt-main">
        <header className="workspace-topbar">
          <div className="workspace-breadcrumb">
            <button className="mgmt-menu" onClick={() => setMobile(!mobile)} aria-label="Open navigation"><Menu/></button>
            <span className="breadcrumb-root">Workspace</span><ChevronRight size={14}/><b>{label(sub || active)}</b>
          </div>
          <div className="mgmt-tools">
            <label className="workspace-search"><Search size={15}/><input placeholder={hindiMode ? "खोजें..." : "Search workspace"}/></label>
            <button aria-label="Notifications" onClick={() => setNotice(hindiMode ? "अभी कोई नई सूचना नहीं है।" : "No new notifications in this preview.")}><Bell/></button>
            <button aria-label="Switch language" onClick={() => setHindiMode(!hindiMode)}><Languages/><span className="language-label">{hindiMode ? "EN" : "हि"}</span></button>
            <button aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun/> : <Moon/>}</button>
            <span className="role-pill">{role}</span>
          </div>
        </header>

        <div className="mgmt-content">
          <div className="mgmt-title">
            <div><small>SPIDY PHYSICAL LIBRARY / {role.toUpperCase()}</small><h1>{active === "Overview" ? (hindiMode ? role === "Owner" ? "ओनर डैशबोर्ड" : "स्टाफ डैशबोर्ड" : role + " Dashboard") : label(sub || active)}</h1><p>{hindiMode ? "लाइब्रेरी के सभी कार्य एक ही जगह से प्रबंधित करें।" : "Manage library operations from one organised workspace."}</p></div>
            {active !== "Overview" && <button className="mgmt-primary" onClick={() => setForm(true)}><Plus size={15}/>{hindiMode ? "जोड़ें / बनाएँ" : "Add / Create"}</button>}
          </div>
          {notice && <div className="mgmt-notice" role="status">{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
          <div className="mgmt-warning"><ShieldCheck size={18}/><span><b>{hindiMode ? "केवल फ्रंटएंड प्रीव्यू।" : "Frontend preview only."}</b> {hindiMode ? "लॉगिन, अनुमतियाँ और डेटाबेस अभी जुड़े नहीं हैं। वास्तविक छात्र या भुगतान जानकारी दर्ज न करें।" : "Authentication, permissions, database and persistent records are not connected. Do not enter real student or payment information."}</span></div>

          {active === "Overview" ? <>
            <div className="mgmt-welcome-strip"><div><span className="welcome-icon"><Sparkles size={17}/></span><div><b>{hindiMode ? "नमस्ते! आपका कार्यक्षेत्र तैयार है।" : "Welcome to your workspace"}</b><small>{hindiMode ? "आज के लाइब्रेरी कार्य यहाँ से शुरू करें।" : "A clear view of your library operations, all in one place."}</small></div></div><span className="welcome-date">{new Date().toLocaleDateString(hindiMode ? "hi-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span></div>
            <div className="mgmt-stats">{(role === "Owner" ? ["Total Students", "Active Students", "Expired Memberships", "Today's Attendance", "Today's Collection", "Pending Fees", "Available Seats", "Shift Occupancy"] : ["Assigned Students", "Today's Attendance", "Today's Collection", "Pending Follow-ups"]).map((x, i) => {
              const icons = [Users, GraduationCap, CalendarDays, ClipboardCheck, Wallet, Activity, Armchair, FileBarChart];
              const StatIcon = icons[i];
              return <article className="workspace-stat" key={x}><div className="stat-label"><small>{hindiMode ? ({"Total Students":"कुल छात्र","Active Students":"सक्रिय छात्र","Expired Memberships":"समाप्त सदस्यता","Today's Attendance":"आज की उपस्थिति","Today's Collection":"आज का संग्रह","Pending Fees":"बकाया शुल्क","Available Seats":"उपलब्ध सीटें","Shift Occupancy":"शिफ्ट उपयोग"} as Record<string,string>)[x] || x : x}</small><i><StatIcon size={17}/></i></div><b>—</b><span>{hindiMode ? "डेटाबेस जुड़ना बाकी" : "Connect database to view live data"}</span></article>;
            })}</div>
            <div className="mgmt-grid">
              <article className="workspace-actions-card"><div className="workspace-card-heading"><div><small>{label("QUICK ACTIONS")}</small><h2>{label("Daily operations")}</h2></div><span>{hindiMode ? "शॉर्टकट" : "SHORTCUTS"}</span></div><div className="mgmt-actions">{["Add Admission", "Collect Payment", "Mark Attendance", "Create Notice", "View Reports", ...(role === "Owner" ? ["Manage Staff", "Security Centre", "Backup & Restore"] : [])].map(x => <button key={x} onClick={() => { const target = x === "Add Admission" ? "Students" : x === "Collect Payment" ? "Payments" : x === "Mark Attendance" ? "Attendance" : x === "Create Notice" ? "Notices" : x === "Manage Staff" ? "Staff Management" : x; setActive(target); setSub(x); }}><Plus size={14}/>{label(x)}<ChevronRight size={14}/></button>)}</div></article>
              <article className="workspace-health-card"><div className="workspace-card-heading"><div><small>{label("SYSTEM STATUS")}</small><h2>{hindiMode ? "सेवा स्थिति" : "Services overview"}</h2></div><span className="preview-status">PREVIEW</span></div>{["Public website · Live deployment", "Database · Not connected", "Authentication · Preview gate only", "Backups · Not configured"].map((x, i) => <p className="mgmt-status" key={x}><i className={i === 0 ? "status-dot ok" : "status-dot pending"}/>{x}<ChevronRight size={13}/></p>)}</article>
            </div>
          </> : <article className="mgmt-card workspace-module">
            <div className="mgmt-tabs">{(subs[active] || ["Overview", "Records", "Settings"]).map(x => <button className={sub === x ? "on" : ""} key={x} onClick={() => setSub(x)}>{label(x)}</button>)}</div>
            <div className="module-heading"><div><small>{role.toUpperCase()} / {active.toUpperCase()}</small><h2>{label(sub || active)}</h2></div><span className="preview-status">DESIGN PREVIEW</span></div>
            <p>{hindiMode ? "यह मॉड्यूल का डिज़ाइन प्रीव्यू है। वास्तविक रिकॉर्ड और सेव करने की सुविधा डेटाबेस कनेक्शन के बाद बनेगी।" : "A structured preview of this module. Real records, validation and save actions will be implemented after database integration."}</p>
            {sub && <div className="mgmt-empty"><span className="empty-icon"><BookOpen size={24}/></span><b>{label(sub)}</b><span>{hindiMode ? "फॉर्म और रिकॉर्ड टेबल अगले इम्प्लीमेंटेशन चरण में जोड़े जाएँगे।" : "Professional forms, filters and record tables will be added in the module implementation phase."}</span><button className="mgmt-primary" onClick={() => setForm(true)}><Plus size={14}/>{hindiMode ? "फॉर्म प्रीव्यू" : "Preview form"}</button></div>}
          </article>}
          <footer><span>SPIDY Physical Library · {role} Workspace</span><Link href="/">Open Public Website ↗</Link></footer>
        </div>
      </section>

      <nav className="workspace-bottom-nav" aria-label="Quick navigation">
        {quickItems.map(([name, Icon]) => <button key={name} className={active === name ? "active" : ""} onClick={() => openSection(name)}><Icon size={18}/><span>{label(name)}</span></button>)}
      </nav>

      {form && <div className="mgmt-overlay" role="dialog" aria-modal="true"><form onSubmit={e => { e.preventDefault(); setForm(false); setNotice(hindiMode ? "प्रीव्यू मोड: कोई रिकॉर्ड सेव नहीं हुआ।" : "Preview interaction only — no record was saved."); }}>
        <button type="button" className="mgmt-close" onClick={() => setForm(false)} aria-label="Close"><X/></button><small>DESIGN PREVIEW</small><h2>{label(sub || active)}</h2><p>{hindiMode ? "यह केवल फॉर्म का प्रीव्यू है। डेटाबेस अभी जुड़ा नहीं है।" : "This form is illustrative only. Database is not connected."}</p>
        <label>{hindiMode ? "नाम / शीर्षक" : "Name / Title"}<input required placeholder={hindiMode ? "उदाहरण दर्ज करें" : "Enter sample value"}/></label><label>{hindiMode ? "विवरण" : "Notes"}<input placeholder={hindiMode ? "वैकल्पिक जानकारी" : "Optional details"}/></label><button className="mgmt-primary">{hindiMode ? "प्रीव्यू सेव करें" : "Save preview"}</button>
      </form></div>}
    </main>
  );
}
