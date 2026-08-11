# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**项目路径**: `D:\code\skills-platform`

## Build & Dev Commands

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Project Architecture

Next.js 16 App Router project — TypeScript strict mode, no `any`.

### Key Directories

| Path | Purpose |
|------|---------|
| `src/app/` | App Router pages and API routes |
| `src/app/api/skills/` | REST API: list (GET /api/skills), detail (GET /api/skills/[id]), submit (POST /api/skills/submit) |
| `src/app/skills/[skillId]/` | Skill detail page (SSR) |
| `src/components/` | Client and Server components |
| `src/data/skills/` | Mock skill data files (one `.ts` per skill) |
| `src/lib/skills.ts` | Data layer: search, filter, CRUD, pagination |
| `src/types/skill.ts` | All TypeScript interfaces |

### Component Tree

```
RootLayout (ThemeProvider + Nav + Toaster)
└── / (HomePage)
    ├── SearchHero (big search bar, "use client")
    ├── SkillCard[] (Server Component, comic card style)
    ├── Pagination (comic style, "use client")
    └── FAQ (comic cards)
└── /skills/[skillId] (SkillDetailPage, SSR)
    ├── CopyButton[] ("use client", comic style)
    └── MarkdownPreview (Server Component, shiki highlighting)
```

### Design System — Comic/Cartoon Minimalist

Thick borders (2.5px), rounded corners (12-16px), box-shadow offset for 3D effect:

- `.comic-border` — 2.5px solid black border, 12px radius
- `.comic-card` — white bg, 16px radius, 4px offset shadow, hover lift effect
- `.comic-search` — search bar with 14px radius, offset shadow
- `.comic-btn` — 10px radius, 3px offset shadow, press-down active state
- `.tag-blue` — blue pill tag with 999px radius, blue border + light blue bg

### Adding a New Skill

1. Create `src/data/skills/<name>.ts` with `export const raw = { frontmatter, content, attachments }` (use `as const` on attachment `type` fields)
2. Register it in `src/lib/skills.ts` `rawSkills` object
3. Build passes if all types are correct

### API Routes

- `GET /api/skills?q=keyword&category=分类` — returns `{ skills, categories }`
- `GET /api/skills/[skillId]` — returns `{ skill }` with full content + attachments
- `POST /api/skills/submit` — `{ content }` — simulated submission

### Type Safety

- `SkillFrontmatter` — YAML frontmatter fields
- `SkillMeta` — derived metadata
- `SkillData` — full skill with content + attachments
- `SkillListItem` — list view subset
- `AttachmentType` — `"file" | "directory"` (use `as const` in data files)