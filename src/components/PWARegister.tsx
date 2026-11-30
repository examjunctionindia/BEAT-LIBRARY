"use client";
import {useEffect} from "react";
export default function PWARegister(){useEffect(()=>{if(!("serviceWorker" in navigator))return;const base=window.location.pathname.startsWith("/BEAT-LIBRARY/")?"/BEAT-LIBRARY":"";navigator.serviceWorker.register(base+"/sw.js",{scope:base+"/"}).catch(()=>{});},[]);return null;}
