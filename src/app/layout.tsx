import type { Metadata } from "next";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "./globals.css";
import "@/styles/print.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const bengali = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], variable: "--font-bengali", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "TaskHub",
  description: "Self-hosted team TaskHub — Kanban, timeline, calendar and reports.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TaskHub",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png?v=2",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Follow the device theme so browser UI/status bar matches and reduces flashes.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${bengali.variable} antialiased`} style={{ backgroundColor: "var(--canvas)", color: "var(--text)" }}>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('tt_theme');if(!t){var m=document.cookie.match(/tt_theme=([^;]+)/);t=m&&m[1]}if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.classList.toggle('dark',t==='dark');var s=localStorage.getItem('tt.sidebar');document.documentElement.dataset.sb=s==='collapsed'?'collapsed':'expanded'}catch(e){}})();`,
          }}
        />
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
