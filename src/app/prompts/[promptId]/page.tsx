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
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="tag-blue text-sm">{prompt.category}</span>
          <span className="text-sm font-mono font-bold" style={{ color: "var(--text-tertiary)" }}>
            {prompt.id}
          </span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl leading-none" aria-hidden="true">{prompt.emoji}</span>
          <h1 className="text-3xl font-black tracking-tight" style={{ color: "var(--text-primary)" }}>
            {prompt.name}
          </h1>
        </div>
        <p className="text-base mb-5" style={{ color: "var(--text-secondary)", fontWeight: 500, lineHeight: 1.7 }}>
          {prompt.description}
        </p>

        <div className="flex items-center gap-3">
          <CopyButton text={prompt.content} label="复制提示词" feedback="提示词已复制到剪贴板" />
          <Link
            href="/prompts"
            className="comic-btn inline-flex items-center px-4 py-2 text-sm font-semibold no-underline"
            style={{ background: "var(--bg-elv)" }}
          >
            返回列表
          </Link>
        </div>
      </div>

      <div style={{ borderTop: "2px solid var(--divider)" }} className="mb-8" />

      <MarkdownPreview content={prompt.content} />
    </div>
  );
}
