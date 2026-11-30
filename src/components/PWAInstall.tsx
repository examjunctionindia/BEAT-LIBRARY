"use client";
import {useEffect,useState} from "react";
import {Download, Smartphone, X} from "lucide-react";
type InstallPromptEvent = Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:"accepted"|"dismissed"}>};
export default function PWAInstall(){
 const [promptEvent,setPromptEvent]=useState<InstallPromptEvent|null>(null);
 const [installed,setInstalled]=useState(false);
 const [help,setHelp]=useState(false);
 useEffect(()=>{
  const standalone=window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & {standalone?:boolean}).standalone===true;
  setInstalled(standalone);
  const before=(event:Event)=>{event.preventDefault();setPromptEvent(event as InstallPromptEvent);};
  const done=()=>{setInstalled(true);setPromptEvent(null);setHelp(false);};
  window.addEventListener("beforeinstallprompt",before);window.addEventListener("appinstalled",done);
  return()=>{window.removeEventListener("beforeinstallprompt",before);window.removeEventListener("appinstalled",done);};
 },[]);
 if(installed)return null;
 const install=async()=>{if(!promptEvent){setHelp(true);return;}await promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice.outcome==="accepted")setPromptEvent(null);};
 return <><button className="pwa-install-button" onClick={install} aria-label="Install SPIDY app"><Download size={18}/><span>Install App</span></button>
 {help&&<div className="pwa-help-backdrop" onClick={()=>setHelp(false)}><section className="pwa-help-card" role="dialog" aria-modal="true" aria-labelledby="pwa-help-title" onClick={e=>e.stopPropagation()}><button className="pwa-help-close" onClick={()=>setHelp(false)} aria-label="Close"><X size={19}/></button><div className="pwa-help-icon"><Smartphone size={26}/></div><h2 id="pwa-help-title">Install SPIDY App</h2><p>Browser menu खोलें और <b>Install app</b> या <b>Add to Home screen</b> चुनें।</p><small>अगर विकल्प नहीं दिखता, Chrome में वेबसाइट खोलकर फिर कोशिश करें।</small><button className="pwa-help-ok" onClick={()=>setHelp(false)}>ठीक है</button></section></div>}</>;
}