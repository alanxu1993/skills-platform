"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

export function Pagination({ currentPage, totalPages }: PaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage <= 1}
        className="comic-btn px-4 py-1.5 text-sm disabled:opacity-30"
      >
        上一页
      </button>
      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`e-${i}`} className="px-1 text-sm font-bold" style={{ color: "var(--text-tertiary)" }}>···</span>
        ) : (
          <button
            key={p}
            onClick={() => goToPage(p)}
            className="comic-btn px-3 py-1.5 text-sm min-w-[36px] text-center"
            style={{
              background: p === currentPage ? "var(--tag-blue-bg)" : "var(--bg-elv)",
              color: p === currentPage ? "var(--tag-blue-text)" : "var(--text-primary)",
              borderColor: p === currentPage ? "var(--tag-blue)" : undefined,
            }}
          >
            {p}
          </button>
        )
      )}
      <button
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="comic-btn px-4 py-1.5 text-sm disabled:opacity-30"
      >
        下一页
      </button>
    </div>
  );
}