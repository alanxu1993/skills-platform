import { Suspense } from "react";
import { SearchHero } from "@/components/SearchHero";
import { SkillCard } from "@/components/SkillCard";
import { Pagination } from "@/components/Pagination";
import { FAQ } from "@/components/FAQ";
import { GhostMarketIllustration } from "@/components/GhostMarketIllustration";
import { searchSkills, getSkillsByPage } from "@/lib/skills";
import type { SkillListItem } from "@/types/skill";

interface SkillsPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

async function SkillsPage({ searchParams }: SkillsPageProps) {
  const params = await searchParams;
  const query = params.q;
  const page = parseInt(params.page || "1", 10);

  const allSkills: SkillListItem[] = searchSkills(query, undefined);
  const { items: skills, total, totalPages } = getSkillsByPage(allSkills, page);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Hero area */}
      <div className="text-center mb-10">
        <GhostMarketIllustration />
        <h1 className="text-3xl font-black tracking-tight mb-3" style={{ color: "var(--text-primary)" }}>
          发现让 AI 更好用的 Skills
        </h1>
        <p className="text-base mb-6" style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
          记录全球 Agent Skills，释放 AI 执行潜力
        </p>
        <Suspense fallback={null}>
          <SearchHero path="/skills" placeholder="搜索技能、标签或关键词..." />
        </Suspense>
      </div>

      {/* Result count */}
      <div className="mb-5 text-sm font-medium" style={{ color: "var(--text-tertiary)" }}>
        {allSkills.length > 0 ? (
          <>共找到 <strong style={{ color: "var(--text-primary)" }}>{total}</strong> 个技能</>
        ) : (
          "未找到匹配的技能"
        )}
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map((skill) => (
          <SkillCard key={skill.id} skill={skill} />
        ))}
      </div>

      {/* Pagination */}
      <Pagination currentPage={page} totalPages={totalPages} />

      {/* FAQ */}
      <FAQ />
    </div>
  );
}

export default async function Page(props: SkillsPageProps) {
  return <SkillsPage {...props} />;
}
