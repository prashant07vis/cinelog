import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/auth/AuthProvider";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import NewsSection from "@/components/news/NewsSection";
import Dock from "@/components/layout/Dock";
import TopBar from "@/components/layout/TopBar";

const inter = Inter({ subsets: ["latin"] });
// Runs before first paint so the page never flashes the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}if(t==='light'){document.documentElement.classList.add('light')}}catch(e){}})();`;

export const metadata: Metadata = {
  title: { default: "Cinelog - your life in film", template: "%s | Cinelog" },
  description: "Search films, log what you watch, write reviews and get recommendations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
        <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={inter.className}>
                <AuthProvider>
          <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col">
            <TopBar />
            <main className="flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10">{children}</main>
            <NewsSection/>
            <Footer />
          </div>
          <Dock />
          <MobileNav />
        </AuthProvider>
      </body>
    </html>
  );
}
