# Claude Agent Skills Platform

面向程序员的 Claude Agent **标准化 Skill 包**资源分发平台。浏览、检索、复制一键安装命令，快速获取高质量 Skill 包。

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

访问 `http://localhost:3000` 查看。

## 项目结构

```
src/
├── app/
│   ├── api/
│   │   └── skills/
│   │       ├── route.ts            # GET /api/skills - 技能列表（支持分类/搜索）
│   │       ├── [skillId]/route.ts  # GET /api/skills/:id - 技能详情
│   │       └── submit/route.ts     # POST /api/skills/submit - 提交新技能
│   ├── skills/[skillId]/page.tsx   # 技能详情页（SSR）
│   ├── page.tsx                    # 首页/技能列表页
│   ├── layout.tsx                  # 全局布局（导航栏、主题、Footer）
│   └── globals.css                 # 全局样式 + CSS 变量（亮/暗主题）
├── components/
│   ├── ThemeProvider.tsx           # 亮暗主题 Provider
│   ├── Navbar.tsx                  # 顶部导航栏
│   ├── Sidebar.tsx                 # 分类侧边栏
│   ├── SearchBar.tsx               # 全局搜索框
│   ├── SkillCard.tsx               # 技能卡片
│   ├── MarkdownPreview.tsx         # Markdown 渲染（shiki 高亮）
│   └── CopyButton.tsx              # 复制按钮
├── data/skills/                    # Mock 技能数据
│   ├── code-review.ts
│   ├── database-migration.ts
│   ├── markdown-to-docx.ts
│   ├── log-analyzer.ts
│   ├── api-contract-test.ts
│   └── git-workflow-helper.ts
├── lib/
│   └── skills.ts                   # 技能数据操作（CRUD、搜索、分类）
└── types/
    └── skill.ts                    # TypeScript 类型定义
```

## 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript (strict mode, no `any`)
- **样式**: Tailwind CSS 4 + CSS 变量主题系统
- **代码高亮**: shiki
- **元数据解析**: gray-matter (预留给真实数据源)
- **Toast 通知**: react-hot-toast

## 设计规范

- 克制、简洁、工程文档风格，长文本阅读友好
- 无渐变、无发光、无毛玻璃、无霓虹效果
- 品牌色仅使用深炭灰，无蓝色/紫色
- 所有圆角为 0，border-radius: 0
- 方块按钮风格，hover 仅轻微阴影变化

## 主题

支持亮色/暗色模式切换，通过 CSS 变量实现，存储在 `localStorage` 中持久化。

## API 接口

### GET /api/skills
获取技能列表，支持筛选和搜索。

| 参数 | 类型 | 说明 |
|------|------|------|
| q | string | 关键词搜索（名称、描述、标签） |
| category | string | 分类筛选 |

### GET /api/skills/:skillId
获取单个技能详情，包含完整 Markdown 内容和附件列表。

### POST /api/skills/submit
提交新技能（模拟，待审核）。

```json
{ "content": "---\nname: my-skill\n...\n---\n..." }
```

## 新增 Skill 方法

### 方式一：直接添加数据文件

1. 在 `src/data/skills/` 下新建 `.ts` 文件，格式参考现有文件：

```ts
export const raw = {
  frontmatter: {
    name: "skill-name",
    description: "简短描述",
    category: "分类名称",
    tags: ["标签1", "标签2"],
  },
  content: `# skill-name\n\n正文内容...`,
  attachments: [
    { path: "scripts/run.sh", type: "file", name: "运行脚本" },
  ],
};
```

2. 在 `src/lib/skills.ts` 的 `rawSkills` 对象中注册新条目。

### 方式二：通过 GitHub 仓库同步（推荐）

参考下方"对接真实 GitHub 仓库"方案。

## 对接真实 GitHub 仓库改造方案

### 方案一：GitHub API 直接读取（推荐）

1. 使用 GitHub API 读取仓库 `codefather/skills` 的目录结构
2. 通过 `raw.githubusercontent.com` 获取每个 SKILL.md 的原始内容
3. 使用 `gray-matter` 解析 frontmatter
4. 服务端缓存结果，避免 API 限频

```ts
const response = await fetch(
  "https://api.github.com/repos/codefather/skills/contents/"
);
const items = await response.json();
```

### 方案二：Git Submodule + 本地构建

1. 将技能仓库作为 Git Submodule 添加到 `content/skills-repo`
2. 构建时批量读取所有 SKILL.md 文件
3. 使用 `gray-matter` 解析 frontmatter 和正文
4. 生成静态数据供 Next.js 使用

### 方案三：CMS 托管

1. 使用 Strapi / Contentful 等 Headless CMS 管理技能数据
2. 通过 CMS API 获取分类、标签和内容
3. 支持后台编辑和即时发布

## 许可证

MIT