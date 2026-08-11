"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useEffect, useState } from "react";

export function SearchHero({
  path = "/",
  placeholder = "搜索技能、标签或关键词...",
}: {
  path?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(searchParams.get("q") || "");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (value.trim()) {
      params.set("q", value.trim());
    }
    const qs = params.toString();
    router.push(`${path}?${qs}`);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="comic-search flex items-center gap-3 px-5 py-3.5">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: "var(--text-tertiary)", flexShrink: 0 }}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          className="w-full outline-none bg-transparent text-lg"
          style={{ color: "var(--text-primary)" }}
        />
        <button
          onClick={handleSearch}
          className="comic-btn px-4 py-1.5 text-sm font-semibold shrink-0"
        >
          搜索
        </button>
      </div>
    </div>
  );
}