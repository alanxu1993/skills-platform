import Link from "next/link";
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
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
  // 去掉正文开头的 `# 技能名` 一级标题，避免与页面标题重复
  const content = skill.content.replace(/^# [^\n]*\n+/, "");

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* 面包屑 */}
      <nav
        className="flex items-center gap-2 text-sm mb-8"
        style={{ color: "var(--text-tertiary)" }}
        aria-label="面包屑"
      >
        <Link href="/skills" className="no-underline hover:opacity-70 transition-opacity">
          技能库
        </Link>
        <span aria-hidden="true" className="opacity-50">/</span>
        <span className="font-medium truncate" style={{ color: "var(--text-primary)" }}>
          {skill.id}
        </span>
      </nav>

      {/* 头部 */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="tag-blue text-sm">{skill.category}</span>
          <span className="text-sm font-mono" style={{ color: "var(--text-tertiary)" }}>
            {skill.id}
          </span>
        </div>
        <h1
          className="text-4xl font-bold tracking-tight mb-4"
          style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
        >
          {skill.name}
        </h1>
        <p
          className="text-lg mb-6"
          style={{ color: "var(--text-secondary)", fontWeight: 500, lineHeight: 1.7, maxWidth: "65ch" }}
        >
          {skill.description}
        </p>
        {/* Tags */}
        <div className="flex items-center gap-2 flex-wrap">
          {skill.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-medium px-3 py-1"
              style={{
                color: "var(--text-tertiary)",
                border: "1px solid var(--divider)",
                borderRadius: "999px",
                background: "var(--bg-elv)",
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      </header>

      {/* 快速安装 */}
      <section className="comic-card p-5 mb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold mb-0.5" style={{ color: "var(--text-primary)" }}>
              快速安装
            </h2>
            <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              一条命令即可安装到 Claude Code
            </p>
          </div>
          <CopyButton text={skill.content} label="复制 SKILL.md" feedback="SKILL.md 已复制到剪贴板" />
        </div>
        <div
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg"
          style={{ background: "var(--code-bg)", border: "1px solid var(--divider)" }}
        >
          <span className="text-sm font-mono font-bold" style={{ color: "var(--text-tertiary)" }}>
            $
          </span>
          <code className="flex-1 text-sm font-mono truncate" style={{ color: "var(--text-primary)" }}>
            {installCommand}
          </code>
          <CopyButton text={installCommand} label="复制" feedback="安装命令已复制到剪贴板" />
        </div>
      </section>

      {/* 正文 */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            文档
          </h2>
          <div className="flex-1" style={{ borderTop: "1px solid var(--divider)" }} />
        </div>
        <MarkdownPreview content={content} />
      </section>

      {/* 附件 */}
      {skill.attachments.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              附件
            </h2>
            <span className="text-xs font-medium" style={{ color: "var(--text-tertiary)" }}>
              {skill.attachments.length} 个文件
            </span>
            <div className="flex-1" style={{ borderTop: "1px solid var(--divider)" }} />
          </div>
          <ul className="comic-card" style={{ background: "var(--bg-elv)" }}>
            {skill.attachments.map((attachment, index) => (
              <li
                key={index}
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderTop: index === 0 ? undefined : "1px solid var(--divider)" }}
              >
                <span style={{ color: "var(--text-tertiary)", flexShrink: 0 }}>
                  <AttachmentIcon type={attachment.type} />
                </span>
                <span className="font-mono text-sm" style={{ color: "var(--text-primary)" }}>
                  {attachment.path}
                </span>
                <span className="ml-auto text-xs shrink-0" style={{ color: "var(--text-tertiary)" }}>
                  {attachment.name}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <FAQ />
    </div>
  );
}
