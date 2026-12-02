import type { Metadata } from "next";
import "./globals.css";
import PWARegister from "@/components/PWARegister";
import PWAInstall from "@/components/PWAInstall";
import AnimationSpeedMode from "@/components/AnimationSpeedMode";
export const metadata: Metadata = { title: "SPIDY Physical Library", description: "A focused physical library and management workspace.", applicationName: "SPIDY Physical Library", manifest: "/manifest.json", themeColor: "#172640" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><PWARegister/><PWAInstall/><AnimationSpeedMode/>{children}</body></html>; }
