import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import type { SkillData } from "@/types/skill";
import type { PromptData } from "@/types/prompt";

/**
 * 运行时数据存储（JSON 文件持久化）。
 *
 * 设计：静态源码数据（src/data/*）作为基础，后台的增删改写入一个 JSON
 * 覆盖文件。读取层合并两者：先取静态数据，删掉 deletedIds 中标记的条目，
 * 再套用运行时 upsert（按 id 覆盖或新增）。
 *
 * 存储路径：默认 `<cwd>/data/store.json`，可用环境变量 `DATA_FILE` 覆盖
 * （服务器部署时建议指向项目目录外，避免重新部署时被覆盖）。
 */

interface StoreFile {
  skills: SkillData[];
  prompts: PromptData[];
  deletedSkillIds: string[];
  deletedPromptIds: string[];
}

function getStorePath(): string {
  return process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json");
}

export function readStore(): StoreFile {
  const file = getStorePath();
  try {
    const raw = readFileSync(/* turbopackIgnore: true */ file, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreFile>;
    return {
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      prompts: Array.isArray(parsed.prompts) ? parsed.prompts : [],
      deletedSkillIds: Array.isArray(parsed.deletedSkillIds) ? parsed.deletedSkillIds : [],
      deletedPromptIds: Array.isArray(parsed.deletedPromptIds) ? parsed.deletedPromptIds : [],
    };
  } catch {
    // 文件不存在或损坏时视为空 store
    return { skills: [], prompts: [], deletedSkillIds: [], deletedPromptIds: [] };
  }
}

function writeStore(store: StoreFile): void {
  const file = getStorePath();
  mkdirSync(/* turbopackIgnore: true */ path.dirname(file), { recursive: true });
  writeFileSync(/* turbopackIgnore: true */ file, JSON.stringify(store, null, 2), "utf-8");
}

// ---------- Skills CRUD ----------

export function upsertSkill(skill: SkillData): void {
  const store = readStore();
  store.skills = store.skills.filter((s) => s.id !== skill.id);
  store.skills.push(skill);
  store.deletedSkillIds = store.deletedSkillIds.filter((id) => id !== skill.id);
  writeStore(store);
}

export function deleteSkill(id: string): void {
  const store = readStore();
  store.skills = store.skills.filter((s) => s.id !== id);
  if (!store.deletedSkillIds.includes(id)) {
    store.deletedSkillIds.push(id);
  }
  writeStore(store);
}

// ---------- Prompts CRUD ----------

export function upsertPrompt(prompt: PromptData): void {
  const store = readStore();
  store.prompts = store.prompts.filter((p) => p.id !== prompt.id);
  store.prompts.push(prompt);
  store.deletedPromptIds = store.deletedPromptIds.filter((id) => id !== prompt.id);
  writeStore(store);
}

export function deletePrompt(id: string): void {
  const store = readStore();
  store.prompts = store.prompts.filter((p) => p.id !== id);
  if (!store.deletedPromptIds.includes(id)) {
    store.deletedPromptIds.push(id);
  }
  writeStore(store);
}
