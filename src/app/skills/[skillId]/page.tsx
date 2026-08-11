import { notFound } from "next/navigation";
import { getSkillById } from "@/lib/skills";
import { MarkdownPreview } from "@/components/MarkdownPreview";
import { CopyButton } from "@/components/CopyButton";
import { FAQ } from "@/components/FAQ";
import type { SkillData } from "@/types/skill";
import type { Metadata } from "next";

interface SkillDetailProps {
  params: Promise<{ skillId: string }>;
}

export async function generateMetadata({ params }: SkillDetailProps): Promise<Metadata> {
  const { skillId } = await params;
  const skill = getSkillById(skillId);
  if (!skill) return { title: "技能未找到" };
  return {
    title: `${skill.name} - Skills Platform`,
    description: skill.description,
  };
}

function AttachmentIcon({ type }: { type: "file" | "directory" }) {
  if (type === "directory") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

export default async function SkillDetailPage({ params }: SkillDetailProps) {
  const { skillId } = await params;
  const skill: SkillData | null = getSkillById(skillId);

  if (!skill) {
    notFound();
  }

  const installCommand = `npx skills add codefather/${skillId}`;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="tag-blue text-sm">
            {skill.category}
          </span>
          <span className="text-sm font-mono font-bold" style={{ color: "var(--text-tertiary)" }}>
            {skill.id}
          </span>
        </div>

        <h1 className="text-3xl font-black tracking-tight mb-3" style={{ color: "var(--text-primary)" }}>
          {skill.name}
        </h1>
        <p className="text-base mb-5" style={{ color: "var(--text-secondary)", fontWeight: 500, lineHeight: 1.7 }}>
          {skill.description}
        </p>

        {/* Tags */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          {skill.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-medium px-3 py-1"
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

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <CopyButton
            text={skill.content}
            label="复制 SKILL.md"
            feedback="SKILL.md 已复制到剪贴板"
          />
          <CopyButton
            text={installCommand}
            label="复制安装命令"
            feedback="安装命令已复制到剪贴板"
          />
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "2px solid var(--divider)" }} className="mb-8" />

      {/* Markdown Content */}
      <MarkdownPreview content={skill.content} />

      {/* Attachments */}
      {skill.attachments.length > 0 && (
        <>
          <div style={{ borderTop: "2px solid var(--divider)" }} className="my-8" />
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-4" style={{ color: "var(--text-primary)" }}>
              附件
            </h2>
            <ul className="space-y-2">
              {skill.attachments.map((attachment, index) => (
                <li
                  key={index}
                  className="comic-card flex items-center gap-2.5 px-4 py-3 text-sm"
                  style={{ background: "var(--bg-elv)" }}
                >
                  <AttachmentIcon type={attachment.type} />
                  <span className="font-medium" style={{ color: "var(--text-primary)" }}>{attachment.path}</span>
                  <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                    ({attachment.name})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* FAQ */}
      <FAQ />
    </div>
  );
}