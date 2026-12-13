import type { Metadata } from "next";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "./globals.css";
import "@/styles/print.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const bengali = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], variable: "--font-bengali", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

/** Canonical public origin; `APP_URL` is set per environment (falls back to localhost). */
const SITE_URL = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const SITE_NAME = "TaskHub";
const SITE_TITLE = "TaskHub — Team Task Tracker";
const SITE_DESCRIPTION =
  "TaskHub is a team task tracker with a Kanban board, table, timeline, calendar, workload and reports — built for project teams that plan by dates and working hours.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "TaskHub",
    "task tracker",
    "team task management",
    "kanban board",
    "project management",
    "workload planning",
    "timeline",
    "calendar",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: { index: true, follow: true },
  // Google Search Console ownership check for https://its-taskhub.vercel.app/
  // (URL-prefix property). Keep this tag in place: removing it un-verifies the
  // property and Search Console stops reporting.
  verification: { google: "KiMUWsyrOC4WXI4x22CsTP0q4y7DU80PXUc2r-XYQW4" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/icon-512.png"],
  },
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
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${bengali.variable} antialiased`} style={{ backgroundColor: "var(--canvas)", color: "var(--text)" }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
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
