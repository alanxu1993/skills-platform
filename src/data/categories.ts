export const categoryIcons: Record<string, string> = {
  "Claude 官方": "claude",
  "效率工具": "tool",
  "软件开发": "code",
  "数据与分析": "chart",
  "开发运维": "server",
  "商业营销": "market",
  "测试安全": "shield",
  "文档处理": "doc",
  "内容媒体": "media",
  "研究": "research",
  "数据库": "database",
  "区块链": "blockchain",
  "生活": "life",
  "协作管理": "team",
};

export const subCategories: Record<string, string[]> = {
  "软件开发": ["frontend-design", "java-dev", "code-review"],
  "数据库": ["sql-optimizer", "database-migration"],
  "文档处理": ["markdown-to-docx", "pdf-extractor"],
  "开发运维": ["docker-deploy", "log-analyzer"],
  "测试安全": ["api-contract-test"],
  "效率工具": ["git-workflow-helper", "frontend-design"],
  "数据与分析": ["data-cleaner"],
};

export function getCategoryIcon(category: string): string {
  return categoryIcons[category] || "code";
}

export function getSubTags(category: string, skills: { id: string; category: string }[]): string[] {
  return skills
    .filter((s) => s.category === category)
    .map((s) => s.id);
}