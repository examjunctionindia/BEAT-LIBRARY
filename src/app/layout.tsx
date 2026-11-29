import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SPIDY Physical Library | Library Management", description: "Modern physical library management workspace", applicationName: "SPIDY Physical Library", manifest: "/manifest.json", themeColor: "#071d22" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
