"use client";

import Link from "next/link";
import { useTheme } from "./ThemeProvider";

export function Nav() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="h-14 flex items-center px-6"
      style={{ background: "var(--navbar-bg)", borderBottom: "1px solid var(--divider)" }}
    >
      <div className="dark" style={{ display: "none" }} />
      <div className="mx-auto w-full max-w-6xl flex items-center justify-between">
        <Link href="/skills" className="flex items-center gap-2.5 no-underline">
          <span className="text-lg font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Skills Platform
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="comic-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-sm no-underline"
            style={{ background: "var(--bg-elv)" }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            管理
          </Link>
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