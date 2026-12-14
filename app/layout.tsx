import type { Metadata } from "next";
import { Archivo_Black, IBM_Plex_Mono, Space_Grotesk, DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
const display = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const reading = Space_Grotesk({ subsets: ["latin"], variable: "--font-reading", display: "swap" });
const mono = IBM_Plex_Mono({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap", preload: false });
const heading = Manrope({ subsets: ["latin"], variable: "--font-heading", display: "swap", preload: false });
export const metadata: Metadata = {
  title: "Noel Perland — IT consultant and full-stack developer",
  description:
    "Noel Perland is a Stockholm-based IT consultant and full-stack developer interested in IT operations, systems engineering and cybersecurity. Explore projects in web development and automation.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${reading.variable} ${mono.variable} ${body.variable} ${heading.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `(()=>{let saved;try{saved=localStorage.getItem('portfolio2-theme')??localStorage.getItem('np-theme')}catch{}document.documentElement.dataset.theme=saved==='dark'||saved==='light'?saved:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()` }} /></head>
      <body>{children}</body>
    </html>
  );
}
