import { writeFileSync, readFileSync } from "node:fs";
import matter from "gray-matter";

const REPO = "jnMetaCode/agency-agents-zh";
const TREE_URL = `https://api.github.com/repos/${REPO}/git/trees/HEAD?recursive=1`;
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/HEAD`;
const OUT = "src/data/prompts-data.ts";
const CATEGORY_FILE = "src/data/prompt-categories.ts";

const EXCLUDE_TOP = new Set(["assets", "scripts"]);
const USER_AGENT = { "User-Agent": "skills-platform-sync" };

function loadCategoryMap() {
  const src = readFileSync(CATEGORY_FILE, "utf8");
  const block = src.match(/PROMPT_CATEGORY_MAP: Record<string, string> = \{([\s\S]*?)\};/);
  if (!block) throw new Error("无法在 prompt-categories.ts 中找到 PROMPT_CATEGORY_MAP");
  const map = {};
  for (const [, key, value] of block[1].matchAll(/"?([a-z][a-z0-9-]*)"?:\s*"([^"]*)"/g)) {
    map[key] = value;
  }
  return map;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: USER_AGENT });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.json();
}

async function fetchRaw(path, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${RAW_BASE}/${path}`, { headers: USER_AGENT });
      if (!res.ok) throw new Error(`GET raw ${path} -> ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function main() {
  const categoryMap = loadCategoryMap();
  const tree = await fetchJson(TREE_URL);
  const paths = tree.tree.map((t) => t.path);

  const promptPaths = paths.filter((p) =>
    p.endsWith(".md") &&
    p.includes("/") &&
    !p.startsWith(".") &&
    !EXCLUDE_TOP.has(p.split("/")[0])
  );

  const prompts = [];
  const skipped = [];
  for (const p of promptPaths) {
    try {
      const text = await fetchRaw(p);
      const { data, content } = matter(text);
      if (!data.name || !data.description) {
        skipped.push(p);
        continue;
      }
      const segments = p.replace(/\.md$/, "").split("/");
      prompts.push({
        id: segments.join("-"),
        name: String(data.name).trim(),
        description: String(data.description).trim(),
        emoji: data.emoji ? String(data.emoji).trim() : "🤖",
        color: data.color ? String(data.color).trim() : "gray",
        category: categoryMap[segments[0]] || segments[0],
        content: content.trim(),
      });
    } catch (err) {
      skipped.push(`${p} (${err.message})`);
    }
  }

  prompts.sort((a, b) =>
    a.category.localeCompare(b.category, "zh") || a.id.localeCompare(b.id)
  );

  const header = [
    "// 本文件由 scripts/sync-prompts.mjs 自动生成，请勿手工编辑。",
    `// 数据来源: https://github.com/${REPO} (MIT)`,
    `// 生成时间: ${new Date().toISOString()}`,
    "import type { PromptData } from \"@/types/prompt\";",
    "",
    `export const promptsData: PromptData[] = ${JSON.stringify(prompts, null, 2)};`,
    "",
  ].join("\n");

  writeFileSync(OUT, header, "utf8");
  console.log(`✅ 已生成 ${OUT}（${prompts.length} 条提示词，跳过 ${skipped.length} 个文件）`);
  if (skipped.length > 0) {
    console.log("跳过列表:");
    for (const s of skipped.slice(0, 30)) console.log(`  - ${s}`);
    if (skipped.length > 30) console.log(`  ... 等共 ${skipped.length} 个`);
  }
}

main().catch((err) => {
  console.error("❌ 同步失败:", err.message);
  process.exit(1);
});
