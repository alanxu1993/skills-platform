# 提示词库（Prompt Library）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 skills-platform 中新增「提示词库」模块，展示来自 jnMetaCode/agency-agents-zh（MIT）的 260+ 个中文 AI 专家角色提示词，支持浏览、搜索、分类筛选、分页、详情与一键复制。

**Architecture:** 集成到现有 Next.js App Router 项目。新增 `/prompts` 列表页与 `/prompts/[promptId]` 详情页（SSR），数据层 `src/lib/prompts.ts` 镜像现有 `src/lib/skills.ts`。数据由 `scripts/sync-prompts.mjs` 从 GitHub 下载、gray-matter 解析后生成单数据模块 `src/data/prompts-data.ts`。UI 完全复用现有 comic 设计系统（comic-card / comic-btn / tag-blue / CSS 变量）。

**Tech Stack:** Next.js 16 (App Router), TypeScript strict, Tailwind CSS 4, gray-matter（已装）, shiki（已装，详情页高亮）, vitest（Task 3 新增）。

## Global Constraints

- 项目根目录：`f:\Study share\skill-platfom`（路径含空格，shell 命令必须加引号）
- TypeScript strict mode，禁止 `any`
- 数据源仓库：`jnMetaCode/agency-agents-zh`（MIT），仅生成文件 `src/data/prompts-data.ts` 由脚本产出，禁止手工编辑
- 提示词 `category` 存中文显示名（经 `PROMPT_CATEGORY_MAP` 映射，未命中原样）
- 提示词 `id` = 相对路径去 `.md`、`/` 转 `-`（如 `engineering-engineering-code-reviewer`）
- 所有 UI 沿用 comic 设计系统与 `--bg-*` / `--text-*` / `--divider` CSS 变量，不引入紫色圆角等新视觉体系
- 每个任务结束必须 `git commit`，commit message 结尾带 `Co-Authored-By: Claude <noreply@anthropic.com>`
- **偏差说明**：设计文档原列「FAQ 复用」，但现有 `FAQ.tsx` 内容为 Agent Skills 专属，与提示词库无关，故列表/详情页均不渲染 FAQ（避免误导）。除此外按设计执行。

---

### Task 1: 类型定义与分类映射

**Files:**
- Create: `src/types/prompt.ts`
- Create: `src/data/prompt-categories.ts`

**Interfaces:**
- Produces: `PromptFrontmatter`、`PromptMeta`、`PromptData`、`PromptListItem` 四种类型；`PROMPT_CATEGORY_MAP: Record<string, string>`；`getPromptCategoryLabel(dir: string): string`。Task 2 脚本、Task 3 数据层、Task 5/6 页面均依赖这些类型与映射。

- [ ] **Step 1: 创建类型文件 `src/types/prompt.ts`**

```ts
export interface PromptFrontmatter {
  name: string;
  description: string;
  emoji: string;
  color: string;
}

export interface PromptMeta {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  category: string; // 中文分类显示名
}

export interface PromptData extends PromptMeta {
  content: string;
}

export interface PromptListItem {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  category: string;
}
```

- [ ] **Step 2: 创建分类映射 `src/data/prompt-categories.ts`**

```ts
export const PROMPT_CATEGORY_MAP: Record<string, string> = {
  specialized: "专项",
  marketing: "营销",
  engineering: "工程",
  gis: "地理信息",
  security: "安全",
  testing: "测试",
  sales: "销售",
  finance: "金融",
  design: "设计",
  support: "客服",
  "project-management": "项目管理",
  "paid-media": "付费投放",
  "spatial-computing": "空间计算",
  examples: "示例",
  academic: "学术",
  "supply-chain": "供应链",
  product: "产品",
  "game-development": "游戏开发",
  legal: "法务",
  hr: "人事",
  strategy: "战略",
  integrations: "集成",
};

export function getPromptCategoryLabel(dir: string): string {
  return PROMPT_CATEGORY_MAP[dir] || dir;
}
```

> 注意：脚本会通过正则读取本文件的键值对作为唯一数据源，格式保持 `  键: "值",` 每行一条，不要改排版。

- [ ] **Step 3: 类型检查**

Run: `cd "f:/Study share/skill-platfom" && npx tsc --noEmit`
Expected: 无输出、退出码 0（通过）。

- [ ] **Step 4: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add src/types/prompt.ts src/data/prompt-categories.ts && git commit -m "feat: add prompt types and category map

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 2: 同步脚本并生成提示词数据

**Files:**
- Create: `scripts/sync-prompts.mjs`
- Modify: `package.json`（加 `sync:prompts` 脚本）
- Create（由脚本生成）: `src/data/prompts-data.ts`

**Interfaces:**
- Consumes: `src/types/prompt.ts` 的 `PromptData` 类型（生成文件的 import）
- Produces: `src/data/prompts-data.ts` 导出 `promptsData: PromptData[]`，Task 3 数据层消费

- [ ] **Step 1: 创建同步脚本 `scripts/sync-prompts.mjs`**

```js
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
```

> 说明：脚本在运行时通过正则读取 `prompt-categories.ts` 的键值对（唯一数据源，无重复）。`gray-matter` 已是项目依赖（CommonJS，ESM 中 `import matter` 正常互操作）。

- [ ] **Step 2: 在 `package.json` 的 `scripts` 中加入同步命令**

```json
    "sync:prompts": "node scripts/sync-prompts.mjs",
```

改完后 `scripts` 区块应为：
```json
  "scripts": {
    "dev": "next dev -p 3002",
    "build": "next build",
    "start": "next start -p 3002",
    "lint": "eslint",
    "sync:prompts": "node scripts/sync-prompts.mjs"
  },
```

- [ ] **Step 3: 运行脚本生成数据**

Run: `cd "f:/Study share/skill-platfom" && npm run sync:prompts`
Expected: 输出 `✅ 已生成 src/data/prompts-data.ts（N 条提示词，跳过 M 个文件）`，N 应 > 200。

- [ ] **Step 4: 校验生成文件**

Run: `cd "f:/Study share/skill-platfom" && npx tsc --noEmit`
Expected: 通过（生成文件类型正确）。
然后抽查：
Run: `grep -c '"id":' "f:/Study share/skill-platfom/src/data/prompts-data.ts"`
Expected: 输出数字 = N（与脚本输出一致）。
Run: `grep -o '"category": "[^"]*"' "f:/Study share/skill-platfom/src/data/prompts-data.ts" | sort -u`
Expected: 输出中文分类名列表，无英文目录名残留（如出现 `engineering` 等未映射目录则 Task 1 映射表需补项）。

- [ ] **Step 5: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add scripts/sync-prompts.mjs package.json src/data/prompts-data.ts && git commit -m "feat: add prompt sync script and generated data

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 3: 数据层与单元测试

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json`（加 `test` / `test:watch` 脚本）
- Create: `src/lib/prompts.ts`
- Create: `src/lib/prompts.test.ts`

**Interfaces:**
- Consumes: `src/data/prompts-data.ts` 的 `promptsData`；`src/types/prompt.ts` 类型
- Produces: `getAllPrompts(): PromptListItem[]`、`getPromptById(id: string): PromptData | null`、`getAllPromptCategories(): string[]`、`searchPrompts(query?: string, category?: string): PromptListItem[]`、`getPromptsByPage(prompts: PromptListItem[], page: number, pageSize?: number): { items, total, totalPages }`。Task 5 列表页、Task 6 详情页消费。

- [ ] **Step 1: 安装 vitest 并加脚本**

Run: `cd "f:/Study share/skill-platfom" && npm install -D vitest`
Expected: 安装成功。

在 `package.json` 的 `scripts` 中追加：
```json
    "test": "vitest run",
    "test:watch": "vitest"
```

- [ ] **Step 2: 创建 `vitest.config.ts`（解析 `@` 路径别名）**

```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
  },
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"),
    },
  },
});
```

- [ ] **Step 3: 编写失败测试 `src/lib/prompts.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import {
  getAllPrompts,
  getPromptById,
  getAllPromptCategories,
  searchPrompts,
  getPromptsByPage,
} from "./prompts";

describe("prompts 数据层", () => {
  it("返回全部提示词且字段完整", () => {
    const all = getAllPrompts();
    expect(all.length).toBeGreaterThan(200);
    for (const p of all.slice(0, 20)) {
      expect(p.id).toBeTruthy();
      expect(p.name).toBeTruthy();
      expect(p.description).toBeTruthy();
      expect(p.emoji).toBeTruthy();
      expect(p.category).toBeTruthy();
    }
  });

  it("未知 id 返回 null", () => {
    expect(getPromptById("does-not-exist")).toBeNull();
  });

  it("已知 id 返回完整正文", () => {
    const known = getAllPrompts()[0];
    const detail = getPromptById(known.id);
    expect(detail).not.toBeNull();
    expect(detail!.content.length).toBeGreaterThan(10);
  });

  it("分类列表非空且排序", () => {
    const cats = getAllPromptCategories();
    expect(cats.length).toBeGreaterThan(10);
    expect([...cats].sort()).toEqual(cats);
  });

  it("按分类筛选", () => {
    const cats = getAllPromptCategories();
    const found = searchPrompts(undefined, cats[0]);
    expect(found.length).toBeGreaterThan(0);
    for (const p of found) expect(p.category).toBe(cats[0]);
  });

  it("按关键词搜索命中", () => {
    const found = searchPrompts("工程");
    expect(found.length).toBeGreaterThan(0);
  });

  it("无意义关键词返回空", () => {
    expect(searchPrompts("zzzzqqqqwvwvwxyz")).toEqual([]);
  });

  it("分页正确", () => {
    const all = getAllPrompts();
    const page1 = getPromptsByPage(all, 1);
    expect(page1.items.length).toBe(12);
    expect(page1.total).toBe(all.length);
    expect(page1.totalPages).toBe(Math.ceil(all.length / 12));
    const page2 = getPromptsByPage(all, 2);
    expect(page2.items.length).toBeGreaterThanOrEqual(0);
    expect(page2.items[0]?.id).not.toBe(page1.items[0]?.id);
  });
});
```

> 提示：`prompts.ts` 尚未实现，`npm run test` 会因模块不存在而失败——这正是预期的红。

- [ ] **Step 4: 运行测试确认失败**

Run: `cd "f:/Study share/skill-platfom" && npm run test 2>&1 | tail -20`
Expected: FAIL，报 `Cannot find module './prompts'` 或类似模块解析错误。

- [ ] **Step 5: 实现数据层 `src/lib/prompts.ts`**

```ts
import type { PromptData, PromptListItem } from "@/types/prompt";
import { promptsData } from "@/data/prompts-data";

export function getAllPrompts(): PromptListItem[] {
  return promptsData.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    emoji: p.emoji,
    color: p.color,
    category: p.category,
  }));
}

export function getPromptById(id: string): PromptData | null {
  return promptsData.find((p) => p.id === id) ?? null;
}

export function getAllPromptCategories(): string[] {
  return Array.from(new Set(promptsData.map((p) => p.category))).sort();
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
```

> 签名与 `src/lib/skills.ts` 的 `searchSkills`/`getSkillsByPage` 镜像，只是类型换成 Prompt。

- [ ] **Step 6: 运行测试确认通过**

Run: `cd "f:/Study share/skill-platfom" && npm run test`
Expected: PASS，全部用例通过。

- [ ] **Step 7: 类型检查**

Run: `cd "f:/Study share/skill-platfom" && npx tsc --noEmit`
Expected: 通过。

- [ ] **Step 8: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add vitest.config.ts package.json src/lib/prompts.ts src/lib/prompts.test.ts && git commit -m "feat: add prompt data layer with tests

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 4: PromptCard 组件与强调色样式

**Files:**
- Modify: `src/app/globals.css`（加 `.prompt-accent`）
- Create: `src/components/PromptCard.tsx`

**Interfaces:**
- Consumes: `PromptListItem` 类型
- Produces: `PromptCard({ prompt }: { prompt: PromptListItem })`，Task 5 列表页渲染。内部定义 color→hex 映射。

- [ ] **Step 1: 在 `src/app/globals.css` 末尾追加强调条样式**

```css
/* Prompt color accent bar (提示词分类强调色竖条) */
.prompt-accent {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 8px;
}
```

> 依赖父元素 `comic-card relative overflow-hidden`（PromptCard 内已加）。

- [ ] **Step 2: 创建 `src/components/PromptCard.tsx`**

```tsx
import Link from "next/link";
import type { PromptListItem } from "@/types/prompt";

const PROMPT_COLORS: Record<string, string> = {
  purple: "#7C3AED",
  blue: "#2563EB",
  green: "#16A34A",
  orange: "#EA580C",
  red: "#DC2626",
  teal: "#0D9488",
  pink: "#DB2777",
  yellow: "#CA8A04",
  gray: "#6B7280",
};

interface PromptCardProps {
  prompt: PromptListItem;
}

export function PromptCard({ prompt }: PromptCardProps) {
  const accent = PROMPT_COLORS[prompt.color] || PROMPT_COLORS.gray;
  return (
    <Link
      href={`/prompts/${prompt.id}`}
      className="comic-card relative overflow-hidden block p-6 no-underline"
      style={{ background: "var(--bg-elv)" }}
    >
      <span className="prompt-accent" style={{ background: accent }} />
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-2xl leading-none" aria-hidden="true">{prompt.emoji}</span>
        <span className="text-base font-black tracking-tight truncate" style={{ color: "var(--text-primary)" }}>
          {prompt.name}
        </span>
      </div>
      <p
        className="mb-4 line-clamp-3"
        style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.7, fontWeight: 500 }}
      >
        {prompt.description}
      </p>
      <div className="flex items-center gap-2">
        <span className="tag-blue">{prompt.category}</span>
        <span className="text-xs font-mono truncate" style={{ color: "var(--text-tertiary)" }}>
          {prompt.id}
        </span>
      </div>
    </Link>
  );
}
```

> 结构与现有 `SkillCard.tsx` 一致，只是加了 emoji 与强调色竖条、去掉 tags（提示词无 tags 字段）。

- [ ] **Step 3: 类型检查与构建**

Run: `cd "f:/Study share/skill-platfom" && npx tsc --noEmit && npm run build`
Expected: 均通过。

- [ ] **Step 4: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add src/app/globals.css src/components/PromptCard.tsx && git commit -m "feat: add PromptCard component with accent style

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 5: 提示词列表页 /prompts

**Files:**
- Modify: `src/components/SearchHero.tsx`（加 `path`、`placeholder` 可选 props，默认值保持现状）
- Create: `src/components/PromptHeroIllustration.tsx`
- Create: `src/app/prompts/page.tsx`

**Interfaces:**
- Consumes: `PromptCard`、`Pagination`、`SearchHero`、`PromptHeroIllustration`、`getAllPromptCategories`/`searchPrompts`/`getPromptsByPage`、`PromptListItem`
- Produces: `/prompts` 路由页面；`SearchHero` 新增可选 props `path?: string`（默认 `"/"`）、`placeholder?: string`

- [ ] **Step 1: 改造 `SearchHero` 支持目标路径与占位符**

将 `src/components/SearchHero.tsx` 的函数签名改为：
```tsx
export function SearchHero({
  path = "/",
  placeholder = "搜索技能、标签或关键词...",
}: {
  path?: string;
  placeholder?: string;
}) {
```
把 `router.push(\`/?${qs}\`)` 改为 `router.push(\`${path}?${qs}\`)`，把 input 的 `placeholder="搜索技能、标签或关键词..."` 改为 `placeholder={placeholder}`。
> 现有首页 `<SearchHero />` 无 props，行为完全不变。

- [ ] **Step 2: 创建 `src/components/PromptHeroIllustration.tsx`（comic 线条风 SVG）**

```tsx
export function PromptHeroIllustration() {
  return (
    <div className="flex justify-center mb-6 overflow-hidden">
      <svg
        width="500"
        height="130"
        viewBox="0 0 500 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ maxWidth: "100%", height: "auto" }}
      >
        {/* 对话气泡 */}
        <path
          d="M70 18 h250 q20 0 20 20 v38 q0 20 -20 20 h-30 l-18 20 v-20 h-202 q-20 0 -20 -20 v-38 q0 -20 20 -20 z"
          stroke="#1A1C20"
          strokeWidth="2.5"
        />
        {/* 气泡内文字行 */}
        <line x1="100" y1="45" x2="310" y2="45" stroke="#1A1C20" strokeWidth="2" />
        <line x1="100" y1="59" x2="272" y2="59" stroke="#1A1C20" strokeWidth="2" />
        <line x1="100" y1="73" x2="230" y2="73" stroke="#1A1C20" strokeWidth="2" />
        {/* 小机器人（轻微上下浮动） */}
        <g transform="translate(420, 28)">
          <animateTransform
            attributeName="transform"
            type="translate"
            values="420 28; 420 23; 420 28"
            dur="3s"
            repeatCount="indefinite"
          />
          <rect x="0" y="0" width="58" height="48" rx="8" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <circle cx="19" cy="19" r="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <circle cx="39" cy="19" r="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <path d="M19 33 q10 7 20 0" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="10" y1="48" x2="10" y2="62" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="48" y1="48" x2="48" y2="62" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="8" y1="-8" x2="8" y2="-16" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="2" y1="-12" x2="14" y2="-12" stroke="#1A1C20" strokeWidth="2.5" />
        </g>
        {/* 装饰点 */}
        <circle cx="395" cy="95" r="4" fill="#1A1C20" />
        <circle cx="452" cy="78" r="3" fill="#1A1C20" />
        <circle cx="368" cy="66" r="3" fill="#1A1C20" />
      </svg>
    </div>
  );
}
```

> 风格与 `GhostMarketIllustration.tsx` 一致：`stroke="#1A1C20"`、strokeWidth 2~2.5、纯线条 + 少量实心装饰。

- [ ] **Step 3: 创建列表页 `src/app/prompts/page.tsx`**

```tsx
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
```

> 偏差说明：不渲染 `FAQ`（其内容为 Agent Skills 专属，见 Global Constraints）。

- [ ] **Step 4: 冒烟验证列表页**

启动开发服务器（后台）：
Run: `cd "f:/Study share/skill-platfom" && npm run dev`
然后：
Run: `curl -s "http://localhost:3002/prompts" | grep -o "提示词库" | head -1`
Expected: 输出 `提示词库`（页面渲染）。
Run: `curl -s "http://localhost:3002/prompts?category=%E5%B7%A5%E7%A8%8B" | grep -c "tag-blue"`（工程分类）
Expected: > 0（工程分类卡片渲染）。
Run: `curl -s "http://localhost:3002/prompts?q=%E4%BB%A3%E7%A0%81" | grep -o "共找到" | head -1`
Expected: 输出 `共找到`（搜索生效）。

- [ ] **Step 5: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add src/components/SearchHero.tsx src/components/PromptHeroIllustration.tsx src/app/prompts/page.tsx && git commit -m "feat: add prompts list page

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 6: 提示词详情页 /prompts/[promptId]

**Files:**
- Create: `src/app/prompts/[promptId]/page.tsx`

**Interfaces:**
- Consumes: `getPromptById`、`MarkdownPreview`、`CopyButton`、`PromptData`
- Produces: `/prompts/[promptId]` SSR 路由，含 `generateMetadata`

- [ ] **Step 1: 创建详情页 `src/app/prompts/[promptId]/page.tsx`**

```tsx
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
```

> 结构镜像 `src/app/skills/[skillId]/page.tsx`，去掉附件/标签，加 emoji 头部。

- [ ] **Step 2: 冒烟验证详情页**

Run: `curl -s "http://localhost:3002/prompts/engineering-engineering-code-reviewer" | grep -o "代码审查员" | head -1`
Expected: 输出 `代码审查员`（详情 SSR 渲染）。
Run: `curl -s -o /dev/null -w "%{http_code}" "http://localhost:3002/prompts/not-a-real-id"`
Expected: `404`（无效 id → notFound）。

- [ ] **Step 3: 类型检查**

Run: `cd "f:/Study share/skill-platfom" && npx tsc --noEmit`
Expected: 通过。

- [ ] **Step 4: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add "src/app/prompts/[promptId]/page.tsx" && git commit -m "feat: add prompt detail page

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 7: 导航入口

**Files:**
- Modify: `src/components/Nav.tsx`

**Interfaces:**
- Consumes: 无新依赖
- Produces: 导航栏出现「技能」「提示词库」两个入口

- [ ] **Step 1: 在 `Nav.tsx` 的品牌链接后插入导航链接**

在 `<header>` 内、品牌 `Link` 与主题切换按钮之间插入：
```tsx
<nav className="hidden md:flex items-center gap-4 ml-6">
  <Link href="/" className="text-sm font-semibold no-underline" style={{ color: "var(--text-primary)" }}>
    技能
  </Link>
  <Link href="/prompts" className="text-sm font-semibold no-underline" style={{ color: "var(--text-primary)" }}>
    提示词库
  </Link>
</nav>
```
`Link` 已在文件顶部 import，无需新增 import。

- [ ] **Step 2: 冒烟验证**

Run: `curl -s "http://localhost:3002/" | grep -o "提示词库" | head -1`
Expected: 输出 `提示词库`（导航入口渲染）。

- [ ] **Step 3: 提交**

```bash
cd "f:/Study share/skill-platfom" && git add src/components/Nav.tsx && git commit -m "feat: add prompts nav entry

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### Task 8: 全量构建与验收

**Files:**
- 无新增（如发现问题则修复对应文件）

**Interfaces:**
- 无

- [ ] **Step 1: 跑全部单元测试**

Run: `cd "f:/Study share/skill-platfom" && npm run test`
Expected: 全部 PASS。

- [ ] **Step 2: 生产构建**

Run: `cd "f:/Study share/skill-platfom" && npm run build`
Expected: 构建成功，无类型错误。

- [ ] **Step 3: 按验收标准逐项冒烟**

保持开发服务器运行（或 `npm run start`），依次验证：
1. `curl -s "http://localhost:3002/prompts"` 渲染列表与结果计数
2. `curl -s "http://localhost:3002/prompts?category=工程"` 仅工程分类卡片
3. `curl -s "http://localhost:3002/prompts?q=搜索词"` 搜索生效、空态文案正确
4. `curl -s "http://localhost:3002/prompts?page=2"` 分页翻页
5. 详情页 SSR + 复制按钮（手动浏览器确认复制 toast）+ 无效 id 404
6. 首页 `/` 技能功能不受影响（回归）

- [ ] **Step 4: 如有修复则提交**

```bash
cd "f:/Study share/skill-platfom" && git add -A && git commit -m "fix: resolve build or smoke-test issues

Co-Authored-By: Claude <noreply@anthropic.com>"
```
（若无修复，跳过本步。）
