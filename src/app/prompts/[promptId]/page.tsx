import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPromptById } from "@/lib/prompts";
import { MarkdownPreview } from "@/components/MarkdownPreview";
import { CopyButton } from "@/components/CopyButton";
import type { PromptData } from "@/types/prompt";

interface PromptDetailProps {
  params: Promise<{ promptId: string }>;
}

export async function generateMetadata({ params }: PromptDetailProps): Promise<Metadata> {
  const { promptId } = await params;
  const prompt = getPromptById(promptId);
  if (!prompt) return { title: "提示词未找到" };
  return { title: `${prompt.name} - Skills Platform`, description: prompt.description };
}

export default async function PromptDetailPage({ params }: PromptDetailProps) {
  const { promptId } = await params;
  const prompt: PromptData | null = getPromptById(promptId);

  if (!prompt) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* 面包屑 */}
      <nav
        className="flex items-center gap-2 text-sm mb-8"
        style={{ color: "var(--text-tertiary)" }}
        aria-label="面包屑"
      >
        <Link href="/prompts" className="no-underline hover:opacity-70 transition-opacity">
          提示词库
        </Link>
        <span aria-hidden="true" className="opacity-50">/</span>
        <span className="font-medium truncate" style={{ color: "var(--text-primary)" }}>
          {prompt.id}
        </span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="tag-blue text-sm">{prompt.category}</span>
          <span className="text-sm font-mono font-bold" style={{ color: "var(--text-tertiary)" }}>
            {prompt.id}
          </span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl leading-none" aria-hidden="true">{prompt.emoji}</span>
          <h1
            className="text-4xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
          >
            {prompt.name}
          </h1>
        </div>
        <p
          className="text-lg mb-6"
          style={{ color: "var(--text-secondary)", fontWeight: 500, lineHeight: 1.7, maxWidth: "65ch" }}
        >
          {prompt.description}
        </p>

        <div className="flex items-center gap-3">
          <CopyButton text={prompt.content} label="复制提示词" feedback="提示词已复制到剪贴板" />
        </div>
      </div>

      <div style={{ borderTop: "1px solid var(--divider)" }} className="mb-8" />

      <MarkdownPreview content={prompt.content} />
    </div>
  );
}
