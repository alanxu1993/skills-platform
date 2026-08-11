"use client";

import Link from "next/link";
import { useTheme } from "./ThemeProvider";

export function Nav() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="h-14 flex items-center px-6"
      style={{ background: "var(--navbar-bg)", borderBottom: "2px solid #1A1C20" }}
    >
      <div className="dark" style={{ display: "none" }} />
      <div className="mx-auto w-full max-w-6xl flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <span className="text-lg font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Skills Platform
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-4 ml-6">
          <Link href="/" className="text-sm font-semibold no-underline" style={{ color: "var(--text-primary)" }}>
            技能
          </Link>
          <Link href="/prompts" className="text-sm font-semibold no-underline" style={{ color: "var(--text-primary)" }}>
            提示词库
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="comic-btn flex items-center gap-1.5 px-3 py-1.5 text-sm"
            style={{ background: "var(--bg-elv)" }}
          >
            {theme === "light" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
              </svg>
            )}
            {theme === "light" ? "暗色" : "亮色"}
          </button>
        </div>
      </div>
    </header>
  );
}