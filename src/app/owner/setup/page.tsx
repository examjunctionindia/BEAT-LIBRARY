"use client";
import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { BookOpen, ShieldCheck, LockKeyhole, Mail, ArrowRight, CheckCircle2, KeyRound } from "lucide-react";

const supabase = createClient("https://lrsorrpjtwzjwqclhqwm.supabase.co", "sb_publishable_HULKDfhvAkc-1lOnr1p-ag_s8HJxeOM");
const OWNER_EMAIL = "examjunction2@gmail.com";
const OWNER_SETUP_URL = "https://beat-library.pages.dev/owner/setup/";

export default function OwnerSetupPage() {
  const router = useRouter();
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
        setPassword("");
        setConfirmPassword("");
        setError("");
        setMessage("Recovery link verified. Set your new Owner password below.");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  async function activateOwner() {
    const { data: result, error: invokeError } = await supabase.functions.invoke("bootstrap-owner");
    if (invokeError) throw new Error(invokeError.message || "Owner activation failed.");
    if (!result?.success || result?.role !== "owner") throw new Error("The server did not confirm Owner activation.");
    await supabase.auth.refreshSession();
    setMessage("Owner role verified. Opening management workspace…");
    window.setTimeout(() => router.replace("/owner"), 900);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if (email.trim().toLowerCase() !== OWNER_EMAIL) throw new Error("This setup is restricted to the registered Owner email.");
      if (recoveryMode) {
        if (password.length < 10) throw new Error("Please use a password with at least 10 characters.");
        if (password !== confirmPassword) throw new Error("New password and confirmation do not match.");
        const { data, error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError || !data.user) throw new Error(updateError?.message || "Password could not be updated. Request a fresh recovery email.");
        if (data.user.email?.toLowerCase() !== OWNER_EMAIL || !data.user.email_confirmed_at) throw new Error("Verified Owner email is required.");
        setMessage("Password updated. Verifying Owner access…");
        await activateOwner();
      } else {
        const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: OWNER_EMAIL, password });
        if (loginError || !data.user) throw new Error("Login failed. Use Forgot password to set the Owner password.");
        if (data.user.email?.toLowerCase() !== OWNER_EMAIL || !data.user.email_confirmed_at) throw new Error("Verified Owner email is required.");
        await activateOwner();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete Owner setup.");
    } finally { setBusy(false); }
  }

  async function sendRecoveryEmail() {
    setBusy(true); setError(""); setMessage("");
    try {
      if (email.trim().toLowerCase() !== OWNER_EMAIL) throw new Error("This recovery is restricted to the registered Owner email.");
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(OWNER_EMAIL, { redirectTo: OWNER_SETUP_URL });
      if (resetError) throw resetError;
      setMessage("Password recovery email sent. Open the newest email on this device and follow its link.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the recovery email.");
    } finally { setBusy(false); }
  }

  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:20,background:"#f3f6fa",color:"#172640"}}>
    <section style={{width:"100%",maxWidth:440,padding:32,borderRadius:22,background:"#fff",border:"1px solid #e1e8f0",boxShadow:"0 20px 60px rgba(23,38,64,.08)"}}>
      <div style={{width:52,height:52,display:"grid",placeItems:"center",borderRadius:15,background:"#eaf5f4",color:"#167d78"}}><BookOpen size={26}/></div>
      <div style={{marginTop:20,fontSize:12,fontWeight:800,letterSpacing:1.5,color:"#167d78"}}>SPIDY PHYSICAL LIBRARY</div>
      <h1 style={{margin:"8px 0",fontSize:27}}>{recoveryMode ? "Set new Owner password" : "Owner account setup"}</h1>
      <p style={{margin:"0 0 24px",color:"#64748b",lineHeight:1.6,fontSize:14}}>{recoveryMode ? "Choose a new password to secure your Owner account." : "Sign in with the verified Owner account to activate Owner access."}</p>
      <form onSubmit={submit} style={{display:"grid",gap:14}}>
        <label style={{display:"grid",gap:7,fontSize:12,fontWeight:700}}>Owner email
          <span style={{display:"flex",alignItems:"center",gap:9,padding:"0 12px",minHeight:46,border:"1px solid #dce4ed",borderRadius:10}}><Mail size={16}/><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required autoComplete="username" style={{width:"100%",border:0,outline:0,color:"#172640"}}/></span>
        </label>
        <label style={{display:"grid",gap:7,fontSize:12,fontWeight:700}}>{recoveryMode ? "New password" : "Account password"}
          <span style={{display:"flex",alignItems:"center",gap:9,padding:"0 12px",minHeight:46,border:"1px solid #dce4ed",borderRadius:10}}><LockKeyhole size={16}/><input value={password} onChange={e=>setPassword(e.target.value)} type="password" required autoComplete={recoveryMode ? "new-password" : "current-password"} placeholder={recoveryMode ? "At least 10 characters" : "Enter your password"} style={{width:"100%",border:0,outline:0,color:"#172640"}}/></span>
        </label>
        {recoveryMode && <label style={{display:"grid",gap:7,fontSize:12,fontWeight:700}}>Confirm new password
          <span style={{display:"flex",alignItems:"center",gap:9,padding:"0 12px",minHeight:46,border:"1px solid #dce4ed",borderRadius:10}}><KeyRound size={16}/><input value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} type="password" required autoComplete="new-password" placeholder="Re-enter new password" style={{width:"100%",border:0,outline:0,color:"#172640"}}/></span>
        </label>}
        {error&&<p role="alert" style={{margin:0,padding:11,borderRadius:9,background:"#fff1f1",color:"#b42318",fontSize:12}}>{error}</p>}
        {message&&<p role="status" style={{margin:0,padding:11,borderRadius:9,background:"#ecfdf3",color:"#067647",fontSize:12,display:"flex",gap:8}}><CheckCircle2 size={16}/>{message}</p>}
        <button disabled={busy||!password||(recoveryMode&&!confirmPassword)} type="submit" style={{marginTop:4,minHeight:48,display:"flex",alignItems:"center",justifyContent:"center",gap:9,border:0,borderRadius:11,background:"#167d78",color:"#fff",fontWeight:750,cursor:"pointer",opacity:busy?.7:1}}>{busy?"Verifying…":recoveryMode?"Save password & activate Owner":"Activate Owner access"}<ArrowRight size={17}/></button>
      </form>
      {!recoveryMode && <button type="button" disabled={busy} onClick={sendRecoveryEmail} style={{marginTop:14,width:"100%",minHeight:42,border:"1px solid #dce4ed",borderRadius:10,background:"#fff",color:"#167d78",fontWeight:700,cursor:"pointer"}}>Forgot password? Send recovery email</button>}
      {recoveryMode && <button type="button" onClick={()=>{setRecoveryMode(false);setPassword("");setConfirmPassword("");setError("");setMessage("");}} style={{marginTop:14,width:"100%",minHeight:42,border:"1px solid #dce4ed",borderRadius:10,background:"#fff",color:"#167d78",fontWeight:700,cursor:"pointer"}}>Back to Owner login</button>}
      <div style={{display:"flex",alignItems:"center",gap:8,marginTop:22,color:"#64748b",fontSize:11}}><ShieldCheck size={16}/> One-time, server-verified Owner activation</div>
      <a href="/" style={{display:"inline-block",marginTop:18,color:"#167d78",fontSize:12,textDecoration:"none"}}>← Back to website</a>
    </section>
  </main>;
}
