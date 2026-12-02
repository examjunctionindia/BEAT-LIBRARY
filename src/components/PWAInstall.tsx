"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {Download} from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome:"accepted"|"dismissed"}>;
};

export default function PWAInstall({placement="floating"}:{placement?:"floating"|"inline"}){
  const pathname=usePathname();
  const [promptEvent,setPromptEvent]=useState<InstallPromptEvent|null>(null);
  const [installed,setInstalled]=useState(false);

  useEffect(()=>{
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & {standalone?:boolean}).standalone === true;
    setInstalled(isStandalone);
    const onBeforeInstall=(event:Event)=>{
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled=()=>setInstalled(true);
    window.addEventListener("beforeinstallprompt",onBeforeInstall);
    window.addEventListener("appinstalled",onInstalled);
    return ()=>{
      window.removeEventListener("beforeinstallprompt",onBeforeInstall);
      window.removeEventListener("appinstalled",onInstalled);
    };
  },[]);

  if(installed || (placement==="floating" && pathname?.startsWith("/student"))) return null;

  const install=async()=>{
    if(!promptEvent){
      window.alert("Chrome ke menu (⋮) me jaakar 'Install app' ya 'Add to Home screen' chunein.");
      return;
    }
    await promptEvent.prompt();
    const choice=await promptEvent.userChoice;
    if(choice.outcome==="accepted") setPromptEvent(null);
  };

  return <button className={`pwa-install-button ${placement==="inline"?"pwa-install-inline":""}`} onClick={install} aria-label="Install SPIDY app">
    <Download size={18}/><span>Install App</span>
  </button>;
}
