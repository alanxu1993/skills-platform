# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 常用命令

```bash
npm run dev          # 本地开发（默认 http://localhost:3002）
npm run build        # 生产构建
npm run start        # 启动生产服务器（默认 http://localhost:3002）
npm run lint         # ESLint 检查
npm run test         # Vitest 单元测试
npm run sync:prompts # 重新生成 prompts 数据（scripts/sync-prompts.mjs）
```

## 项目架构

一个 Next.js 16 App Router 项目（TypeScript strict，禁止 `any`），提供 **Skills 技能库** 和 **Prompts 提示词库** 两个内容板块。

### 1. 页面路由 — App Router

- 首页 [src/app/page.tsx](src/app/page.tsx)
- Skills 列表页 [src/app/skills/page.tsx](src/app/skills/page.tsx)，详情页 [src/app/skills/[skillId]/page.tsx](src/app/skills/[skillId]/page.tsx)
- Prompts 列表页 [src/app/prompts/page.tsx](src/app/prompts/page.tsx)，详情页 [src/app/prompts/[promptId]/page.tsx](src/app/prompts/[promptId]/page.tsx)
- 根布局 [src/app/layout.tsx](src/app/layout.tsx)（ThemeProvider + Nav + Toaster）

### 2. API 路由

- `GET /api/skills` — 技能列表（支持 `?q=` 搜索、`category` 分类）
- `GET /api/skills/[skillId]` — 技能详情（含正文 + 附件）
- `POST /api/skills/submit` — 提交技能（模拟）

路由实现位于 [src/app/api/skills/](src/app/api/skills/)，数据逻辑在 [src/lib/skills.ts](src/lib/skills.ts)。

### 3. 组件

- 服务端组件：[SkillCard.tsx](src/components/SkillCard.tsx)、[PromptCard.tsx](src/components/PromptCard.tsx)、[MarkdownPreview.tsx](src/components/MarkdownPreview.tsx)
- 客户端组件（`"use client"`）：[SearchHero.tsx](src/components/SearchHero.tsx)、[Pagination.tsx](src/components/Pagination.tsx)、[CopyButton.tsx](src/components/CopyButton.tsx)、[Nav.tsx](src/components/Nav.tsx)、[ThemeProvider.tsx](src/components/ThemeProvider.tsx)
- MarkdownPreview 使用 shiki 做代码高亮

### 4. 数据层

- Skills 数据：[src/data/skills/](src/data/skills/)（每个技能一个 `.ts` 文件，导出 `raw = { frontmatter, content, attachments }`）
- Prompts 数据：[src/data/prompts-data.ts](src/data/prompts-data.ts)（由 `npm run sync:prompts` 生成）
- 运行时覆盖：[src/lib/store.ts](src/lib/store.ts) 写入 `data/store.json`，读取层合并（见 §5）
- 类型定义：[src/types/skill.ts](src/types/skill.ts)、[src/types/prompt.ts](src/types/prompt.ts)

### 5. 后台管理（/admin）

- 页面 [src/app/admin/page.tsx](src/app/admin/page.tsx) + 客户端组件 [src/app/admin/admin-dashboard.tsx](src/app/admin/admin-dashboard.tsx)
- 后台 API 位于 [src/app/api/admin/](src/app/api/admin/)（skills / prompts 各含 GET 列表、POST 新增、PUT 更新、DELETE 删除）
- 合并逻辑：读取层（[lib/skills.ts](src/lib/skills.ts)、[lib/prompts.ts](src/lib/prompts.ts)）先取静态数据，删掉 `deletedXxxIds` 中标记的条目，再按 id 套用运行时覆盖（新增或覆盖）
- 鉴权：设置环境变量 `ADMIN_PASSWORD` 后，后台 API 要求请求头 `x-admin-token` 匹配；未设置则后台开放

### 设计系统 — 白色极简风

纯白背景 + 1px 细边框 + 极浅阴影的克制风格（无漫画粗边框 / 偏移阴影 / 蓝色标签）：

- `.comic-card` — 白底，10px 圆角，1px 边框，极浅阴影，hover 阴影加深
- `.comic-search` — 搜索框，10px 圆角，1px 边框，聚焦边框加深
- `.comic-btn` — 按钮，8px 圆角，1px 边框，hover 浅灰底
- `.tag-blue` — 中性灰药丸标签，999px 圆角，1px 边框（已去蓝色）
- 代码块 — 1px 边框 + 浅灰底（`--code-bg`）

### 新增一个 Skill

1. 在 `src/data/skills/` 创建 `<name>.ts`，导出 `raw = { frontmatter, content, attachments }`（附件 `type` 字段用 `as const`）
2. 在 [src/lib/skills.ts](src/lib/skills.ts) 的 `rawSkills` 对象中注册
3. 类型全部正确即通过构建

## 部署

- **Windows 本地构建 → Linux 服务器运行**：服务器 GLIBC 2.17 较旧，不兼容 SWC/Turbopack 原生二进制，必须在本地 `npm run build` 后上传产物
- 部署流程详见 [DEPLOY.md](DEPLOY.md)
- 重启脚本 [restart.sh](restart.sh)

## 其他文件

- [next.config.js](next.config.js) — 已禁用 Turbopack（Cygwin 环境不兼容 SWC）
- [vitest.config.ts](vitest.config.ts) — 测试配置
- [scripts/sync-prompts.mjs](scripts/sync-prompts.mjs) — prompts 数据同步脚本
- [docs/](docs/) — 项目文档
