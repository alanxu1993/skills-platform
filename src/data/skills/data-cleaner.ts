export const raw = {
  frontmatter: {
    name: "data-cleaner",
    description: "自动检测和清洗数据质量问题，包括缺失值、异常值和格式不一致",
    category: "数据与分析",
    tags: ["数据清洗", "ETL", "质量检查", "Pandas"]
  },
  content: `# data-cleaner

自动检测和清洗数据质量问题。

## 检测项

- 缺失值检测
- 异常值检测（IQR/Z-Score）
- 格式一致性检查
- 重复数据检测

## 使用方式

\`\`\`bash
npx skills data-cleaner ./data.csv --report
\`\`\`

## 输出报告

\`\`\`json
{
  "total_rows": 10000,
  "missing_values": {"age": 23, "email": 5},
  "outliers": {"salary": 12},
  "duplicates": 3
}
\`\`\``,
  attachments: []
};