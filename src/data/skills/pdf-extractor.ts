export const raw = {
  frontmatter: {
    name: "pdf-extractor",
    description: "从 PDF 文件中提取文本、表格和元数据，支持批量处理",
    category: "文档处理",
    tags: ["PDF", "提取", "文本", "批量"]
  },
  content: `# pdf-extractor

从 PDF 文件中提取文本、表格和元数据。

## 功能

- 文本提取（保持段落结构）
- 表格提取（CSV/Excel 输出）
- 元数据提取（作者、日期、页数）
- 批量处理

## 使用方式

\`\`\`bash
npx skills pdf-extractor input.pdf --output text
npx skills pdf-extractor input.pdf --output table --format csv
\`\`\``,
  attachments: []
};