# 部署指南

## 目录

- [本地开发](#本地开发)
- [Windows 构建 → Linux 部署](#windows-构建--linux-部署)
- [Vercel 部署](#vercel-部署)
- [Docker 部署](#docker-部署)
- [Nginx 反向代理部署](#nginx-反向代理部署)
- [环境变量](#环境变量)
- [部署检查清单](#部署检查清单)

---

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认 http://localhost:3002）
npm run dev
```

开发模式支持热更新，修改代码后浏览器自动刷新。

## Windows 构建 → Linux 部署

Linux 服务器 GLIBC 版本较旧，不兼容 SWC 原生二进制，因此采用 **Windows 本地构建，上传产物到 Linux 运行** 的方式。

### 第 1 步：Windows 本地构建

```bash
cd D:\code\skills-platform
npm run build
```

### 第 2 步：打包并上传到 Linux 服务器

```bash
# 在 Windows 本地打包（排除 node_modules 和缓存）
cd D:\code\skills-platform
tar --exclude=node_modules --exclude=.next/cache -czf skills-platform.tar.gz .
```

然后用 scp 或宝塔面板等工具上传到服务器，解压：

```bash
# 在 Linux 服务器上解压
tar -xzf skills-platform.tar.gz
```

### 第 3 步：Linux 服务器上配置

```bash
# 确保 next.config.js 是 CommonJS 格式（服务器不兼容 .ts 配置）
cat > next.config.js << 'EOF'
/** @type {import('next').NextConfig} */
const nextConfig = {};
module.exports = nextConfig;
EOF
```

### 第 4 步：安装依赖并启动

```bash
# 只安装生产依赖（轻量）
npm install --production

# 启动
npm run start
```

### 一键脚本

在服务器上执行：

```bash
# 1. 解压上传的包
tar -xzf skills-platform.tar.gz

# 2. 确保 next.config.js 是 CommonJS 格式
cat > next.config.js << 'EOF'
/** @type {import('next').NextConfig} */
const nextConfig = {};
module.exports = nextConfig;
EOF

# 3. 安装生产依赖
npm install --production

# 4. 后台启动
nohup npm run start > .server.log 2>&1 &
echo "✅ 启动完成: http://localhost:3002"
```

### 内存不足解决方案

如果服务器内存不足（`ENOMEM` 错误），先加 swap：

```bash
dd if=/dev/zero of=/swapfile bs=1M count=2048
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
```

查看内存状态：

```bash
free -m
```

## Vercel 部署

推荐方式，零配置部署。

### 步骤

1. **推送代码到 GitHub**

```bash
git init
git add .
git commit -m "init: skills platform"
git remote add origin https://github.com/your-username/skills-platform.git
git push -u origin main
```

2. **在 Vercel 导入项目**
   - 访问 [vercel.com/new](https://vercel.com/new)
   - 选择 GitHub 仓库
   - 框架自动识别为 Next.js
   - 点击 **Deploy**

3. **（可选）配置自定义域名**
   - 在 Vercel 项目设置 → Domains 中添加域名
   - 配置 DNS CNAME 记录指向 `cname.vercel-dns.com`

### 自动部署

连接 GitHub 仓库后，每次推送 `main` 分支会自动触发部署。

## Docker 部署

### 方案一：多阶段构建（推荐）

创建 `Dockerfile`：

```dockerfile
# 构建阶段
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 运行阶段
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

**注意**：需要在 `next.config.js` 中启用 standalone 输出：

```js
const nextConfig = {
  output: "standalone",
};
module.exports = nextConfig;
```

### 方案二：docker-compose

```yaml
# docker-compose.yml
version: "3.9"

services:
  skills-platform:
    build: .
    ports:
      - "3000:3000"
    restart: unless-stopped
    environment:
      - NODE_ENV=production
```

### 构建和运行

```bash
docker build -t skills-platform .
docker run -d -p 3000:3000 skills-platform
```

## Nginx 反向代理部署

### 配置

```nginx
# /etc/nginx/sites-available/skills-platform
server {
    listen 80;
    server_name skills.yourdomain.com;

    # 可选：SSL 配置
    # listen 443 ssl;
    # ssl_certificate /path/to/cert.pem;
    # ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://127.0.0.1:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态资源缓存
    location /_next/static {
        proxy_pass http://127.0.0.1:3002;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }
}
```

### 启用站点

```bash
sudo ln -s /etc/nginx/sites-available/skills-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 使用 PM2 管理进程

```bash
# 安装 PM2
npm install -g pm2

# 启动
pm2 start npm --name "skills-platform" -- start

# 开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
```

## 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `NODE_ENV` | 运行环境 | `production` |
| `PORT` | 端口号 | `3002` |

当前项目无需额外环境变量，所有数据为本地 Mock。

## 部署检查清单

- [ ] `npm run build` 构建通过
- [ ] `npm run start` 生产模式正常启动
- [ ] 首页技能列表正常渲染
- [ ] 搜索功能正常
- [ ] 分类筛选正常
- [ ] 分页导航正常
- [ ] 技能详情页正常展示
- [ ] 复制按钮功能正常
- [ ] Markdown 代码高亮正常
- [ ] 亮暗主题切换正常
- [ ] 页面加载性能良好（Lighthouse 评分）
- [ ] 移动端响应式布局正常
- [ ] 自定义域名 SSL 证书配置正确