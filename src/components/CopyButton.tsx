"use client";

import toast from "react-hot-toast";

interface CopyButtonProps {
  text: string;
  label: string;
  feedback?: string;
}

export function CopyButton({ text, label, feedback = "复制成功" }: CopyButtonProps) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(feedback, {
        style: {
          background: "var(--bg-elv)",
          color: "var(--text-primary)",
          border: "1px solid var(--divider)",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: 500,
        },
      });
    } catch {
      toast.error("复制失败", {
        style: {
          background: "var(--bg-elv)",
          color: "var(--text-primary)",
          border: "1px solid var(--divider)",
          borderRadius: "8px",
          fontSize: "14px",
        },
      });
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="comic-btn inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      {label}
    </button>
  );
}