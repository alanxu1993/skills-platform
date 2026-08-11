export const raw = {
  frontmatter: {
    name: "log-analyzer",
    description: "分析服务器日志文件，提取异常、统计请求模式和性能瓶颈",
    category: "运维",
    tags: ["日志", "监控", "故障排查", "性能"]
  },
  content: `# log-analyzer

分析服务器日志文件，快速定位异常和性能瓶颈。

## 支持的分析类型

### 1. 异常检测
\`\`\`
[ERROR] 2026-08-10 10:23:15 Connection timeout: db01.internal
→ 提取异常堆栈和发生频率
→ 按严重程度排序
\`\`\`

### 2. 请求模式分析
- 统计请求方法分布（GET/POST/PUT/DELETE）
- 端点访问频率 Top-N
- 响应时间百分位分布（P50/P95/P99）

### 3. 性能瓶颈定位
- 慢查询识别（响应时间 > 1s 的请求）
- 周期性负载模式识别
- 资源使用趋势

## 输出格式

\`\`\`json
{
  "summary": {
    "total_lines": 150000,
    "error_count": 23,
    "error_rate": "0.015%",
    "slow_requests": 12
  },
  "top_errors": [
    {
      "message": "Connection timeout",
      "count": 8,
      "severity": "high"
    }
  ]
}
\`\`\`

## 使用方式

\`\`\`bash
npx skills log-analyzer ./logs/access.log
\`\`\`

## 注意事项

- 大文件建议使用 --tail 模式只分析尾部
- 支持 gzip 压缩日志直接分析
- 敏感信息自动脱敏处理`,
  attachments: [
    { path: "scripts/parse.sh", type: "file" as const, name: "解析脚本" },
    { path: "references/log-formats.md", type: "file" as const, name: "日志格式参考" }
  ]
};