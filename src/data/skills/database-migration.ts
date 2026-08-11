export const raw = {
  frontmatter: {
    name: "database-migration",
    description: "安全地规划和执行数据库迁移，包含回滚方案和影响分析",
    category: "数据库",
    tags: ["迁移", "DDL", "回滚", "Schema"]
  },
  content: `# database-migration

规划和执行数据库迁移，确保数据完整性和可回滚性。

## 前置条件

- 数据库有完整的备份
- 已确认当前数据库版本
- 了解表结构和依赖关系

## 迁移流程

### 1. 规划阶段
- 分析 Schema 变更影响
- 评估数据量级和迁移时间
- 确定回滚策略

### 2. 生成迁移脚本
\`\`\`sql
-- 示例：新增列
ALTER TABLE users ADD COLUMN timezone VARCHAR(64) DEFAULT 'UTC';
-- 回滚脚本
-- ALTER TABLE users DROP COLUMN timezone;
\`\`\`

### 3. 执行回滚方案
- 每个迁移步骤必须有对应的回滚脚本
- 迁移失败时自动触发回滚
- 记录迁移日志

## 回滚策略

| 策略类型 | 适用场景 | 风险等级 |
|---------|---------|---------|
| 即时回滚 | 迁移执行中失败 | 低 |
| 版本回退 | 上线后发现问题 | 中 |
| 数据修补 | 数据兼容性问题 | 高 |

## 最佳实践

1. 小批量提交：每次迁移只做一件事
2. 预检：在 staging 环境先执行一遍
3. 监控：迁移过程中持续监控数据库性能`,
  attachments: [
    { path: "scripts/rollback.sh", type: "file" as const, name: "回滚脚本" },
    { path: "templates/migration.sql", type: "file" as const, name: "迁移模板" }
  ]
};