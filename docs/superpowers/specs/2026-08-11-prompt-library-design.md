# 提示词库（Prompt Library）功能设计

**日期**: 2026-08-11
**状态**: 已评审

## 背景与目标

为 skills-platform 新增「提示词库」模块：展示即插即用的中文 AI 专家角色提示词（约 260+ 条），支持浏览、搜索、分类筛选、分页、详情查看与一键复制。提示词数据来自开源项目 [jnMetaCode/agency-agents-zh](https://github.com/jnMetaCode/agency-agents-zh)（MIT 许可）。

功能形态参考 [ai.codefather.cn/prompt](https://ai.codefather.cn/prompt)（搜索 + 卡片列表 + 分页 + 复制），但**视觉风格完全沿用当前项目自己的 comic 设计系统**，参考站点仅作为功能参照。

## 调研结论

### 源数据 jnMetaCode/agency-agents-zh

- 官方描述 267 个中文 AI 专家角色提示词；实际 `.md` 文件约 288 个（259 个 `分类/<名称>.md` + 29 个嵌套 `分类/子目录/<名称>.md`），其中少量为协调模板/说明文档，需按 frontmatter 过滤
- 结构：`<分类目录>/<名称>.md`，部分分类有子目录（如 game-development 下有 blender/godot/unity/unreal-engine 子目录）
- 每个提示词文件 frontmatter 字段：`name`（中文名）、`description`（中文描述）、`emoji`、`color`
- 正文为结构化中文提示词（身份/使命/规则/清单等章节）
- 许可证：MIT

### 参考站点 ai.codefather.cn/prompt

- URL 参数：`q`（搜索）、`current`（页码）、`pageSize`（每页 12）
- 白底圆角卡片、紫色点缀（purple-700/purple-100）、slate 灰阶文字
- 卡片展示标题/描述/内容预览，可一键复制
- **仅借鉴功能形态，不采用其视觉风格**

### 当前项目契合度

- `gray-matter` 已是依赖（README 注明「预留给真实数据源」）
- `{ frontmatter, content }` 数据模型、搜索/分类/分页数据层、SSR 详情页、复制按钮、comic 设计系统、亮暗主题全部现成
- 提示词功能架构与 Skills 几乎逐项对应，可最大化复用

## 关键决策

| 决策点 | 结论 | 理由 |
|--------|------|------|
| 独立项目 or 集成 | **集成到当前项目** | 数据模型/设计系统/组件几乎全部复用；风格一致天然达成 |
| 提示词接入方式 | **构建时下载落地** | 脚本下载解析后生成数据文件；访问快、无网络依赖、构建可复现 |
| 功能范围 | **浏览 + 搜索 + 详情 + 复制** | 与参考站点一致；不做用户上传（无后端存储） |
| 数据模块组织 | **A 单数据模块** | 一个生成文件，改动最少，仅服务端引用 |

## 整体架构

```
RootLayout (ThemeProvider + Nav + Toaster)
├── /                        ← 首页保持 Skills 列表（现状不变）
├── /skills/[skillId]        ← Skills 详情（现状不变）
├── /prompts                 ← 新增：提示词库列表页
│   ├── PromptHeroIllustration（新插画，与 GhostMarketIllustration 同风格）
│   ├── SearchHero（复用）
│   ├── 分类标签行（横向滚动 pill）
│   ├── PromptCard[]（新组件）
│   ├── Pagination（复用，pageSize=12）
│   └── FAQ（复用）
└── /prompts/[promptId]      ← 新增：提示词详情页（SSR）
    ├── 提示词头部（大 emoji + 名称 + tag-blue 分类 + 描述 + 复制按钮）
    └── MarkdownPreview（复用，prose-content + shiki 高亮）
```

Nav 增加「提示词库」入口指向 `/prompts`，与「技能」入口并列。

## 数据层设计

### 类型 `src/types/prompt.ts`

```ts
export interface PromptFrontmatter {
  name: string;        // 中文名称
  description: string; // 中文描述
  emoji: string;
  color: string;       // purple / red / blue / green ...
}

export interface PromptMeta {
  id: string;          // 相对路径去 .md、/ 转 -，如 engineering-engineering-code-reviewer、game-development-unity-unity-architect，保证全局唯一且稳定
  name: string;
  description: string;
  emoji: string;
  color: string;
  category: string;    // 中文分类显示名
}

export interface PromptData extends PromptMeta {
  content: string;     // 完整 Markdown 提示词正文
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

### 数据模块 `src/data/prompts-data.ts`（脚本生成）

- 导出 `promptsData: PromptData[]`，约 260+ 条（约 288 个 `.md` 文件，缺 frontmatter 的协调/说明文档被过滤）
- 文件头注释注明：来源仓库、commit、生成时间、`npm run sync:prompts` 重新生成
- 生成文件不手工编辑，改动一律通过重新运行同步脚本

### 分类映射 `src/data/prompt-categories.ts`（手工维护）

英文目录 → 中文显示名：

| 目录 | 显示名 | 提示词数 |
|------|--------|---------|
| specialized | 专项 | 58 |
| marketing | 营销 | 42 |
| engineering | 工程 | 42 |
| gis | 地理信息 | 12 |
| security | 安全 | 10 |
| testing | 测试 | 9 |
| sales | 销售 | 9 |
| finance | 金融 | 9 |
| design | 设计 | 9 |
| support | 客服 | 7 |
| project-management | 项目管理 | 7 |
| paid-media | 付费投放 | 7 |
| spatial-computing | 空间计算 | 6 |
| examples | 示例 | 6 |
| academic | 学术 | 6 |
| supply-chain | 供应链 | 5 |
| product | 产品 | 5 |
| game-development | 游戏开发 | 5（另有子目录嵌套文件） |
| legal | 法务 | 2 |
| hr | 人事 | 2 |
| strategy | 战略 | 1（另有嵌套协调/playbook 文档，按 frontmatter 过滤） |

- `integrations` 目录无顶层提示词文件，仅含嵌套文档，按 frontmatter 过滤决定是否收录
- `game-development` 子目录（blender/godot/unity/unreal-engine）下的嵌套提示词同样收录，分类归入「游戏开发」
- 未映射到的目录名原样显示

### 数据层 `src/lib/prompts.ts`（镜像 src/lib/skills.ts）

- `getAllPrompts(): PromptListItem[]`
- `getPromptById(id: string): PromptData | null`
- `getAllPromptCategories(): string[]`（返回中文显示名，去重排序）
- `searchPrompts(query?: string, category?: string): PromptListItem[]`
  - query 匹配 name / description / 中文分类名
  - category 按中文分类名精确匹配
- `getPromptsByPage(prompts: PromptListItem[], page: number, pageSize = 12)`
  - 返回 `{ items, total, totalPages }`

## 同步脚本 `scripts/sync-prompts.mjs`

```
流程:
1. 拉取源仓库 git tree（gh api repos/jnMetaCode/agency-agents-zh/git/trees/HEAD?recursive=1）
2. 筛选分类目录（含子目录）下的 .md 文件
3. 排除非提示词文件（README / CATALOG / 顶层说明文档）
4. 逐文件下载 raw（raw.githubusercontent.com）
5. gray-matter 解析 frontmatter
6. 校验 name/description 必填，缺失则跳过并计数
7. 生成 src/data/prompts-data.ts（带来源/时间文件头）
```

- 注册为 `npm run sync:prompts`
- 幂等、可重跑；失败不改动已生成的 `prompts-data.ts`
- 解析失败 / frontmatter 缺失：跳过并 console 报告数量

## UI 与风格

### 列表页 `/prompts`

- 复用首页骨架：居中 Hero + 结果计数 + 卡片网格 + 分页 + FAQ
- Hero：PromptHeroIllustration（新插画）+ 标题「发现让 AI 更懂你的 Prompts」+ 副标题「即插即用的中文 AI 专家角色」+ SearchHero（数量不硬编码，由结果计数行显示真实总数）
- 分类标签行：横向滚动 pill（全部 + 各分类中文名），点击切换 `?category=`
- 卡片网格：`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5`

### PromptCard

```
┌──────────────────────────────┐
│  🧑💻 代码审查员              │  ← 大 emoji + 名称（font-black）
│                               │
│  专业代码审查专家，提供建设性、  │  ← description，line-clamp-3
│  可操作的反馈，聚焦正确性……     │
│                               │
│  [工程]        #code-review   │  ← tag-blue 分类 + color 强调点
└──────────────────────────────┘
```

- 复用 `comic-card`：2.5px 边框 + 4px 偏移阴影 + hover 上浮
- 左侧一条 color 强调色竖条（源 frontmatter 的 color 字段映射到 CSS 色值），仅作为识别元素，不引入新视觉体系
- 整卡 `<Link>` 进详情页

### 详情页 `/prompts/[promptId]`

- 头部 comic-card：大 emoji + 名称 + tag-blue 分类 + 描述 + 复制按钮（复用 CopyButton，复制正文 markdown）
- MarkdownPreview 渲染全文（prose-content + shiki 高亮）
- 底部「返回列表」链接

### 风格原则

- 全部沿用现有 comic 设计系统：comic-card / comic-border / comic-btn / tag-blue / CSS 变量 + 亮暗主题
- 不采用参考站点的紫色圆角风格
- 中文排版与 Skills 页一致（Noto Sans SC、行高 1.7）

## 边界与错误处理

| 场景 | 处理 |
|------|------|
| 脚本解析失败 / 缺 frontmatter | 跳过 + console 报告数量 |
| 无搜索结果 | 「未找到匹配的提示词」 |
| 无效 id 进详情 | `notFound()` 404（与 skills 一致） |
| 分类筛选 | 中文分类名精确匹配，空态显示全部 |
| 同步脚本失败 | 不改动已生成的 `prompts-data.ts` |
| 无 category 参数 | 显示全部分类 |

## 涉及改动文件清单

| 文件 | 动作 |
|------|------|
| `src/types/prompt.ts` | 新增 |
| `src/data/prompt-categories.ts` | 新增 |
| `src/data/prompts-data.ts` | 脚本生成 |
| `src/lib/prompts.ts` | 新增（镜像 skills.ts） |
| `scripts/sync-prompts.mjs` | 新增 |
| `src/components/PromptCard.tsx` | 新增 |
| `src/components/PromptHeroIllustration.tsx` | 新增（插画） |
| `src/app/prompts/page.tsx` | 新增列表页 |
| `src/app/prompts/[promptId]/page.tsx` | 新增详情页 |
| `src/components/Nav.tsx` | 加「提示词库」入口 |
| `package.json` | 加 `sync:prompts` 脚本 |
| `src/app/globals.css` | 加 color 强调条 class |

## 验收标准

1. `npm run sync:prompts` 成功生成 `prompts-data.ts`，260+ 条，frontmatter 完整
2. `/prompts` 列表页正常渲染：卡片、搜索、分类筛选、分页（12/页）
3. `/prompts/[promptId]` 详情页 SSR 正常，markdown 渲染 + 代码高亮 + 复制正常
4. 无效 id 返回 404
5. 亮/暗主题均正常
6. `npm run build` 通过
7. 无结果空态正常展示
