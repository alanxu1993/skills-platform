export const raw = {
  frontmatter: {
    name: "docker-deploy",
    description: "自动化 Docker 部署流程，包括镜像构建、容器编排和健康检查",
    category: "开发运维",
    tags: ["Docker", "部署", "CI/CD", "容器"]
  },
  content: `# docker-deploy

自动化 Docker 部署流程。

## 功能

- Dockerfile 生成和优化
- docker-compose 编排
- 健康检查配置
- 部署脚本生成

## 使用方式

\`\`\`bash
npx skills docker-deploy init --node
npx skills docker-deploy compose --with-redis --with-postgres
\`\`\`

## 输出

- Dockerfile
- docker-compose.yml
- .dockerignore
- deploy.sh`,
  attachments: []
};