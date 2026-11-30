import type { Metadata } from "next";
import "./globals.css";
import PWARegister from "@/components/PWARegister";
import PWAInstall from "@/components/PWAInstall";
export const metadata: Metadata = { title: "SPIDY Physical Library", description: "A focused physical library and management workspace.", applicationName: "SPIDY Physical Library", manifest: "/manifest.json", themeColor: "#071D22", appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "SPIDY Library" } };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><head><meta name="mobile-web-app-capable" content="yes"/><meta name="apple-mobile-web-app-capable" content="yes"/><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/><meta name="apple-mobile-web-app-title" content="SPIDY Library"/></head><body><PWARegister/><PWAInstall/>{children}</body></html>; }