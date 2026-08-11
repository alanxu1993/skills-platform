export const raw = {
  frontmatter: {
    name: "api-contract-test",
    description: "基于 OpenAPI 规范自动生成并执行 API 契约测试用例",
    category: "测试安全",
    tags: ["API测试", "契约测试", "OpenAPI", "自动化"]
  },
  content: `# api-contract-test

基于 OpenAPI 规范自动生成并执行 API 契约测试，确保服务端实现与 API 文档一致。

## 工作原理

\`\`\`
OpenAPI Spec → 解析端点定义 → 生成测试用例 → 执行验证 → 输出报告
                        ↓
              请求/响应 Schema 校验
\`\`\`

## 支持的功能

### 请求验证
- 参数类型和格式校验
- 必填字段检查
- 枚举值范围校验
- 请求体 Schema 匹配

### 响应验证
- HTTP 状态码校验
- 响应体结构校验
- 响应头检查
- 数据格式验证

## 配置示例

\`\`\`yaml
contracts:
  - name: user-api
    spec: ./openapi/users.yaml
    base_url: https://api.example.com/v1
    tests:
      - path: /users
        method: GET
        expected_status: 200
\`\`\`

## 执行命令

\`\`\`bash
# 运行所有契约测试
npx skills api-contract-test --spec ./openapi.yaml

# 指定端点
npx skills api-contract-test --spec ./openapi.yaml --endpoint /users
\`\`\`

## 报告格式

测试结果支持 JSON 和 HTML 两种输出格式，HTML 报告包含请求/响应详情对比。`,
  attachments: [
    { path: "scripts/run-tests.sh", type: "file" as const, name: "测试运行脚本" },
    { path: "references/openapi-best-practices.md", type: "file" as const, name: "OpenAPI 最佳实践" }
  ]
};