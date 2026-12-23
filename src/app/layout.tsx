import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/erp/app-shell";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const themeScript = `(function(){try{var t=localStorage.getItem("clothin-theme");var s=localStorage.getItem("clothin-sidebar")||"dark";var dark=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches&&t==="system");if(dark)document.documentElement.classList.add("dark");document.documentElement.dataset.sidebar=s==="light"?"light":"dark";}catch(e){}})();`;

export const metadata: Metadata = {
  title: {
    default: "Clothin ERP",
    template: "%s · Clothin ERP",
  },
  description: "Retail ERP for Indian retailers and wholesalers",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} font-sans antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
