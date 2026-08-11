import Link from "next/link";
import type { SkillListItem } from "@/types/skill";

interface SkillCardProps {
  skill: SkillListItem;
}

export function SkillCard({ skill }: SkillCardProps) {
  return (
    <Link
      href={`/skills/${skill.id}`}
      className="comic-card block p-6 no-underline"
      style={{ background: "var(--bg-elv)" }}
    >
      {/* Skill ID */}
      <div className="text-sm mb-2 font-mono font-bold" style={{ color: "var(--text-primary)" }}>
        {skill.id}
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-3" style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.7, fontWeight: 500 }}>
        {skill.description}
      </p>

      {/* Tags bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="tag-blue">
          {skill.category}
        </span>
        {skill.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="text-xs font-medium px-2 py-0.5"
            style={{
              color: "var(--text-tertiary)",
              border: "1.5px solid var(--divider)",
              borderRadius: "999px",
            }}
          >
            #{tag}
          </span>
        ))}
      </div>
    </Link>
  );
}