import type { SkillData, SkillListItem, SkillFrontmatter } from "@/types/skill";
import { raw as codeReview } from "@/data/skills/code-review";
import { raw as databaseMigration } from "@/data/skills/database-migration";
import { raw as markdownToDocx } from "@/data/skills/markdown-to-docx";
import { raw as logAnalyzer } from "@/data/skills/log-analyzer";
import { raw as apiContractTest } from "@/data/skills/api-contract-test";
import { raw as gitWorkflowHelper } from "@/data/skills/git-workflow-helper";
import { raw as frontendDesign } from "@/data/skills/frontend-design";
import { raw as javaDev } from "@/data/skills/java-dev";
import { raw as pdfExtractor } from "@/data/skills/pdf-extractor";
import { raw as dataCleaner } from "@/data/skills/data-cleaner";
import { raw as dockerDeploy } from "@/data/skills/docker-deploy";
import { raw as sqlOptimizer } from "@/data/skills/sql-optimizer";

interface RawSkill {
  frontmatter: SkillFrontmatter;
  content: string;
  attachments: { path: string; type: "file" | "directory"; name: string }[];
}

const rawSkills: Record<string, RawSkill> = {
  "code-review": codeReview,
  "database-migration": databaseMigration,
  "markdown-to-docx": markdownToDocx,
  "log-analyzer": logAnalyzer,
  "api-contract-test": apiContractTest,
  "git-workflow-helper": gitWorkflowHelper,
  "frontend-design": frontendDesign,
  "java-dev": javaDev,
  "pdf-extractor": pdfExtractor,
  "data-cleaner": dataCleaner,
  "docker-deploy": dockerDeploy,
  "sql-optimizer": sqlOptimizer,
};

export function getAllSkills(): SkillListItem[] {
  return Object.entries(rawSkills).map(([id, skill]) => ({
    id,
    name: skill.frontmatter.name,
    description: skill.frontmatter.description,
    category: skill.frontmatter.category,
    tags: skill.frontmatter.tags,
  }));
}

export function getSkillById(id: string): SkillData | null {
  const skill = rawSkills[id];
  if (!skill) return null;

  return {
    id,
    name: skill.frontmatter.name,
    description: skill.frontmatter.description,
    category: skill.frontmatter.category,
    tags: skill.frontmatter.tags,
    content: skill.content,
    attachments: skill.attachments,
  };
}

export function getAllCategories(): string[] {
  const categories = new Set<string>();
  for (const skill of Object.values(rawSkills)) {
    categories.add(skill.frontmatter.category);
  }
  return Array.from(categories).sort();
}

export function searchSkills(
  query?: string,
  category?: string
): SkillListItem[] {
  let skills = getAllSkills();

  if (category) {
    skills = skills.filter(
      (s) => s.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (query) {
    const q = query.toLowerCase();
    skills = skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return skills;
}

export function getSkillsByPage(
  skills: SkillListItem[],
  page: number,
  pageSize: number = 12
): { items: SkillListItem[]; total: number; totalPages: number } {
  const total = skills.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const items = skills.slice(start, start + pageSize);
  return { items, total, totalPages };
}