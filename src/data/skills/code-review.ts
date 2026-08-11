export const raw = {
  frontmatter: {
    name: "code-review",
    description: "审查工作区中的变更，按标准和规范两个维度并行审查",
    category: "软件开发",
    tags: ["代码审查", "质量保证", "最佳实践"]
  },
  content: `# code-review

审查当前分支或工作区中的变更，从两个维度进行并行审查。

## 使用场景

在以下场景中使用本技能：
- 提交 PR 前审查自己的变更
- 审查团队成员提交的代码
- 审查工作区中未提交的变更

## 审查维度

### 1. 标准审查（Standards）
检查代码是否遵循仓库中记录的编码标准：
- 代码风格一致性
- 命名规范
- 文件组织结构
- 注释和文档规范

### 2. 规范审查（Spec）
检查代码是否匹配原始需求/规范：
- 功能完整性
- 边界情况处理
- 错误处理
- 性能考量

## 使用步骤

1. 确定审查范围
   - 指定对比基准（commit、branch、tag 或 merge-base）
   - 或审查工作区中所有未提交的变更

2. 运行审查
   - 系统自动并行执行两个维度的审查
   - 每个维度由独立的子代理完成

3. 查看结果
   - 两个维度的审查结果并列展示
   - 标记严重程度和建议

## 输出格式

\`\`\`json
{
  "standards": [
    {
      "file": "src/example.ts",
      "line": 42,
      "severity": "warning",
      "message": "命名不符合项目规范"
    }
  ],
  "spec": [
    {
      "file": "src/example.ts",
      "line": 15,
      "severity": "error",
      "message": "缺少边界情况处理"
    }
  ]
}
\`\`\`

## 注意事项

- 审查结果仅供参考，最终决定权在开发者
- 对于误报（false positive），直接在结果中标记忽略
- 对于严重问题，审查代理会建议修复方案`,
  attachments: [
    { path: "references/review-checklist.md", type: "file" as const, name: "审查清单" },
    { path: "scripts/run-review.sh", type: "file" as const, name: "审查脚本" }
  ]
};