export const raw = {
  frontmatter: {
    name: "markdown-to-docx",
    description: "将 Markdown 文档转换为格式规范的 Word (.docx) 文件",
    category: "文档处理",
    tags: ["Markdown", "Word", "转换", "文档生成"]
  },
  content: `# markdown-to-docx

将 Markdown 文档转换为格式规范的 Word (.docx) 文件，保留标题层级、代码块、表格等结构。

## 支持的转换特性

### 文本格式
- 标题：映射为 Word 标题样式（Heading 1-6）
- 加粗、斜体、行内代码
- 链接和图片

### 结构化元素
- 有序/无序列表
- 表格（保留列对齐）
- 代码块（带灰色背景框）
- 引用块（左侧灰线）

### 特殊处理
- 代码块语法高亮（转换为 Word 着色）
- 多级列表自动编号

## 使用方式

\`\`\`bash
npx skills markdown-to-docx input.md output.docx
\`\`\`

## 配置选项

| 参数 | 说明 | 默认值 |
|------|------|--------|
| --font | 正文字体 | 等线 |
| --size | 正文字号 | 12pt |
| --margin | 页边距 | 2.54cm |

## 输出规范

- 页面大小：A4
- 页边距：标准（2.54cm）
- 样式集：保持与 Markdown 语义一致`,
  attachments: [
    { path: "references/word-styles.md", type: "file" as const, name: "样式参考" },
    { path: "assets/sample-output.docx", type: "file" as const, name: "示例输出" },
    { path: "scripts/", type: "directory" as const, name: "脚本目录" }
  ]
};