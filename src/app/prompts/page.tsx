import { Suspense } from "react";
import Link from "next/link";
import { SearchHero } from "@/components/SearchHero";
import { PromptCard } from "@/components/PromptCard";
import { PromptHeroIllustration } from "@/components/PromptHeroIllustration";
import { Pagination } from "@/components/Pagination";
import { getAllPromptCategories, searchPrompts, getPromptsByPage } from "@/lib/prompts";
import type { PromptListItem } from "@/types/prompt";

interface PromptsPageProps {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}

async function PromptsPage({ searchParams }: PromptsPageProps) {
  const params = await searchParams;
  const query = params.q;
  const category = params.category;
  const rawPage = parseInt(params.page || "1", 10);
  const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  const allPrompts: PromptListItem[] = searchPrompts(query, category);
  const { items: prompts, total, totalPages } = getPromptsByPage(allPrompts, page);
  const categories = getAllPromptCategories();

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Hero */}
      <div className="text-center mb-8">
        <PromptHeroIllustration />
        <h1 className="text-3xl font-black tracking-tight mb-3" style={{ color: "var(--text-primary)" }}>
          提示词库
        </h1>
        <p className="text-base mb-6" style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
          即插即用的中文 AI 专家角色提示词，来源 agency-agents-zh 开源项目
        </p>
        <Suspense fallback={null}>
          <SearchHero path="/prompts" placeholder="搜索提示词、角色或关键词..." />
        </Suspense>
      </div>

      {/* 分类标签行 */}
      <div className="flex items-center gap-2 flex-wrap justify-center mb-6">
        <Link
          href="/prompts"
          className="comic-btn px-3 py-1.5 text-sm no-underline"
          style={{
            background: !category ? "var(--tag-blue-bg)" : "var(--bg-elv)",
            color: !category ? "var(--tag-blue-text)" : "var(--text-primary)",
          }}
        >
          全部
        </Link>
        {categories.map((c) => {
          const active = category === c;
          return (
            <Link
              key={c}
              href={`/prompts?category=${encodeURIComponent(c)}`}
              className="comic-btn px-3 py-1.5 text-sm no-underline"
              style={{
                background: active ? "var(--tag-blue-bg)" : "var(--bg-elv)",
                color: active ? "var(--tag-blue-text)" : "var(--text-primary)",
              }}
            >
              {c}
            </Link>
          );
        })}
      </div>

      {/* 结果计数 */}
      <div className="mb-5 text-sm font-medium" style={{ color: "var(--text-tertiary)" }}>
        {allPrompts.length > 0 ? (
          <>共找到 <strong style={{ color: "var(--text-primary)" }}>{total}</strong> 个提示词</>
        ) : (
          "未找到匹配的提示词"
        )}
      </div>

      {/* 卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {prompts.map((p) => (
          <PromptCard key={p.id} prompt={p} />
        ))}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} />
    </div>
  );
}

export default async function Page(props: PromptsPageProps) {
  return <PromptsPage {...props} />;
}
