import Link from "next/link";
import type { PromptListItem } from "@/types/prompt";

const PROMPT_COLORS: Record<string, string> = {
  purple: "#7C3AED",
  blue: "#2563EB",
  green: "#16A34A",
  orange: "#EA580C",
  red: "#DC2626",
  teal: "#0D9488",
  pink: "#DB2777",
  yellow: "#CA8A04",
  gray: "#6B7280",
};

interface PromptCardProps {
  prompt: PromptListItem;
}

export function PromptCard({ prompt }: PromptCardProps) {
  const accent = PROMPT_COLORS[prompt.color] || PROMPT_COLORS.gray;
  return (
    <Link
      href={`/prompts/${prompt.id}`}
      className="comic-card relative overflow-hidden block p-6 no-underline"
      style={{ background: "var(--bg-elv)" }}
    >
      <span className="prompt-accent" style={{ background: accent }} />
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-2xl leading-none" aria-hidden="true">{prompt.emoji}</span>
        <span className="text-base font-black tracking-tight truncate" style={{ color: "var(--text-primary)" }}>
          {prompt.name}
        </span>
      </div>
      <p
        className="mb-4 line-clamp-3"
        style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.7, fontWeight: 500 }}
      >
        {prompt.description}
      </p>
      <div className="flex items-center gap-2">
        <span className="tag-blue">{prompt.category}</span>
        <span className="text-xs font-mono truncate" style={{ color: "var(--text-tertiary)" }}>
          {prompt.id}
        </span>
      </div>
    </Link>
  );
}
