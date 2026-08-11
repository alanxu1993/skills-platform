export const raw = {
  frontmatter: {
    name: "sql-optimizer",
    description: "分析和优化 SQL 查询性能，提供索引建议和改写方案",
    category: "数据库",
    tags: ["SQL", "优化", "索引", "性能"]
  },
  content: `# sql-optimizer

分析和优化 SQL 查询性能。

## 分析项

- 查询计划分析
- 索引使用建议
- 查询改写优化
- 表结构优化建议

## 使用方式

\`\`\`bash
npx skills sql-optimizer analyze "SELECT * FROM orders WHERE status = 'PENDING'"
\`\`\`

## 输出

\`\`\`yaml
suggestions:
  - type: index
    table: orders
    columns: [status, created_at]
    estimated_improvement: 85%
  - type: rewrite
    suggestion: "使用覆盖索引查询"`,
  attachments: []
};