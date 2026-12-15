import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import ThemeSwitcher from "@/components/theme-switcher";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Agent | 出典から調べる",
  description: "Web開発の公開資料を検索。要点を読み、出典の原文で確認できます。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <header className="masthead">
            <div className="frame flex items-center justify-between">
              <Link href="/" className="brand" aria-label="AI Agent ホーム">
                <svg aria-hidden="true" width="33" height="33" viewBox="0 0 36 36" fill="none">
                  <path d="M3 7l12 4v20L3 27zM33 7l-12 4v20l12-4z" fill="currentColor"/>
                  <path d="M9 3l9 3 9-3" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
                </svg>
                AI Agent
              </Link>
              <ThemeSwitcher />
            </div>
          </header>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
