import type { PromptData, PromptListItem } from "@/types/prompt";
import { readStore } from "@/lib/store";
import { promptsData } from "@/data/prompts-data";

/** 静态源码数据 + 运行时后台覆盖，合并后的全部提示词（含正文） */
export function getAllPromptData(): PromptData[] {
  return getEffectivePrompts();
}

function getEffectivePrompts(): PromptData[] {
  const store = readStore();
  const deleted = new Set(store.deletedPromptIds);
  const map = new Map<string, PromptData>();

  for (const prompt of promptsData) {
    if (deleted.has(prompt.id)) continue;
    map.set(prompt.id, prompt);
  }
  for (const prompt of store.prompts) {
    map.set(prompt.id, prompt);
  }

  return Array.from(map.values());
}

export function getAllPrompts(): PromptListItem[] {
  return getEffectivePrompts().map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    emoji: p.emoji,
    color: p.color,
    category: p.category,
  }));
}

export function getPromptById(id: string): PromptData | null {
  return getEffectivePrompts().find((p) => p.id === id) ?? null;
}

export function getAllPromptCategories(): string[] {
  return Array.from(new Set(getEffectivePrompts().map((p) => p.category))).sort();
}

export function searchPrompts(
  query?: string,
  category?: string
): PromptListItem[] {
  let prompts = getAllPrompts();

  if (category) {
    prompts = prompts.filter((p) => p.category === category);
  }

  if (query) {
    const q = query.toLowerCase();
    prompts = prompts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  return prompts;
}

export function getPromptsByPage(
  prompts: PromptListItem[],
  page: number,
  pageSize: number = 12
): { items: PromptListItem[]; total: number; totalPages: number } {
  const total = prompts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const items = prompts.slice(start, start + pageSize);
  return { items, total, totalPages };
}
