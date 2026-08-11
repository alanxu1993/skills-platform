export const raw = {
  frontmatter: {
    name: "git-workflow-helper",
    description: "自动化 Git 工作流，包括分支管理、提交规范和合并策略",
    category: "效率工具",
    tags: ["Git", "工作流", "自动化", "版本控制"]
  },
  content: `# git-workflow-helper

自动化 Git 工作流，统一团队提交规范，简化分支管理和合并操作。

## 功能

### 1. 提交规范检查
\`\`\`bash
# 检查提交信息是否符合 Conventional Commits 规范
npx skills git-workflow-helper check-commit "feat: add user login"
# ✓ 通过
\`\`\`

### 2. 分支管理
- 自动基于最新主分支创建特性分支
- 分支命名规范校验（feature/ bugfix/ hotfix/）
- 过期分支清理提醒

### 3. 合并策略
- 自动检测合并冲突
- 推荐合并策略（merge / rebase / squash）
- 生成合并请求描述

## 配置

\`\`\`json
{
  "branch_prefixes": ["feature", "bugfix", "hotfix"],
  "commit_types": ["feat", "fix", "docs", "refactor", "test"],
  "auto_cleanup_days": 30
}
\`\`\`

## 使用示例

\`\`\`bash
# 创建新功能分支
npx skills git-workflow-helper start feature/user-auth

# 提交代码
npx skills git-workflow-helper commit "feat: add JWT authentication"

# 完成合并
npx skills git-workflow-helper finish
\`\`\`

## 集成

支持与 GitHub/GitLab 的 Webhook 集成，自动触发 CI 流水线检查。`,
  attachments: [
    { path: "scripts/prepare-commit-msg.sh", type: "file" as const, name: "commit-msg 钩子" },
    { path: "references/conventional-commits.md", type: "file" as const, name: "提交规范参考" }
  ]
};