# Phase 4: Docker 容器化部署实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将前后端项目通过 Docker Compose 部署到腾讯云服务器（Ubuntu 22.04, 2核4G），实现 Nginx + Express + MySQL 三容器编排。

**Architecture:** Nginx 作为统一入口（80/443），托管前端静态文件并将 `/api` 和 `/uploads` 请求反向代理到 Express 容器。Express 和 MySQL 通过 Docker 内部网络通信。

**Tech Stack:** Docker, Docker Compose, Nginx, Node.js 18 Alpine, MySQL 8.0

---

## Task 1: 编写后端 Dockerfile

**Files:**
- Create: `server/Dockerfile`

- [ ] **Step 1: 创建 server/Dockerfile**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --production

COPY src/ ./src/
COPY .env.production ./

RUN mkdir -p uploads

EXPOSE 3000

CMD ["node", "src/server.js"]
```

- [ ] **Step 2: 创建 server/.env.production**

```env
NODE_ENV=production
PORT=3000

MYSQL_HOST=mysql
MYSQL_PORT=3306
MYSQL_USER=restaurant_app
MYSQL_PASSWORD=<自定义强密码>
MYSQL_DATABASE=restaurant_rating

JWT_SECRET=<自定义随机字符串>
JWT_EXPIRES_IN=7d

UPLOAD_DIR=/app/uploads
MAX_FILE_SIZE=5242880
```

---

## Task 2: 编写 Nginx 配置

**Files:**
- Create: `docker/nginx/nginx.conf`
- Create: `docker/nginx/default.conf`

- [ ] **Step 1: 创建 docker/nginx/nginx.conf**

```nginx
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent"';
    access_log /var/log/nginx/access.log main;
    sendfile on;
    keepalive_timeout 65;
    client_max_body_size 10m;
    include /etc/nginx/conf.d/*.conf;
}
```

- [ ] **Step 2: 创建 docker/nginx/default.conf**

```nginx
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    # 前端静态文件
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理
    location /api/ {
        proxy_pass http://app:3000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 上传文件静态服务
    location /uploads/ {
        proxy_pass http://app:3000/uploads/;
    }
}
```

---

## Task 3: 编写前端构建和 Nginx 部署脚本

**Files:**
- Create: `deploy.sh`

- [ ] **Step 1: 创建 deploy.sh**

```bash
#!/bin/bash
set -e

echo "=== 1. 构建前端 ==="
cd restaurant-rating-system
npm install
npm run build
echo "前端构建完成"

echo "=== 2. 启动 Docker 服务 ==="
docker compose -f docker-compose.yml up -d --build
echo "Docker 服务启动完成"

echo "=== 部署完成 ==="
echo "访问地址: http://<服务器IP>"
```

---

## Task 4: 编写 docker-compose.yml

**Files:**
- Create: `docker-compose.yml`

- [ ] **Step 1: 创建 docker-compose.yml**

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: restaurant_mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: <root密码>
      MYSQL_DATABASE: restaurant_rating
      MYSQL_USER: restaurant_app
      MYSQL_PASSWORD: <应用密码>
    volumes:
      - mysql_data:/var/lib/mysql
      - ./server/docker/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"
    networks:
      - app_network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build: ./server
    container_name: restaurant_app
    restart: always
    depends_on:
      mysql:
        condition: service_healthy
    volumes:
      - app_uploads:/app/uploads
    networks:
      - app_network

  nginx:
    image: nginx:alpine
    container_name: restaurant_nginx
    restart: always
    depends_on:
      - app
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./restaurant-rating-system/dist:/usr/share/nginx/html
      - ./docker/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./docker/nginx/default.conf:/etc/nginx/conf.d/default.conf
    networks:
      - app_network

volumes:
  mysql_data:
  app_uploads:

networks:
  app_network:
    driver: bridge
```

---

## Task 5: 服务器环境准备

**在腾讯云服务器上执行：**

- [ ] **Step 1: SSH 登录服务器**

```bash
ssh ubuntu@62.234.91.198
```

- [ ] **Step 2: 确认 Docker 已安装**

```bash
docker --version
docker compose version
```

- [ ] **Step 3: 创建项目目录**

```bash
mkdir -p /home/ubuntu/restaurant-rating
cd /home/ubuntu/restaurant-rating
```

- [ ] **Step 4: 上传项目文件**

通过 scp 或 git clone 将项目上传到服务器：

```bash
# 方式一：scp 上传
scp -r restaurant-rating-system/ ubuntu@62.234.91.198:/home/ubuntu/restaurant-rating/
scp docker-compose.yml ubuntu@62.234.91.198:/home/ubuntu/restaurant-rating/
scp -r docker/ ubuntu@62.234.91.198:/home/ubuntu/restaurant-rating/

# 方式二：git clone（推荐）
git clone <仓库地址> .
```

- [ ] **Step 5: 配置 .env.production**

```bash
cd server
cp .env.example .env.production
# 编辑 .env.production，设置 MYSQL_PASSWORD 和 JWT_SECRET
```

- [ ] **Step 6: 修改 docker-compose.yml 中的密码**

将 `<root密码>` 和 `<应用密码>` 替换为实际密码。

---

## Task 6: 构建和启动

- [ ] **Step 1: 在服务器上构建前端**

```bash
cd /home/ubuntu/restaurant-rating/restaurant-rating-system
npm install
npm run build
```

- [ ] **Step 2: 启动 Docker 服务**

```bash
cd /home/ubuntu/restaurant-rating
docker compose up -d --build
```

- [ ] **Step 3: 检查容器状态**

```bash
docker compose ps
```

应看到 3 个容器都在 running 状态。

- [ ] **Step 4: 查看日志确认无错误**

```bash
docker compose logs -f
```

- [ ] **Step 5: 浏览器访问测试**

访问 `http://62.234.91.198`，验证：
- 首页正常显示
- 餐厅列表正常加载
- 注册/登录功能正常
- 评价/收藏功能正常

---

## Task 7: HTTPS 配置（可选）

- [ ] **Step 1: 安装 certbot**

```bash
sudo apt install -y certbot python3-certbot-nginx
```

- [ ] **Step 2: 申请证书**

```bash
sudo certbot --nginx -d yourdomain.com
```

- [ ] **Step 3: 配置自动续签**

```bash
sudo certbot renew --dry-run
```

---

## Task 8: 数据库备份脚本

- [ ] **Step 1: 创建备份脚本**

```bash
#!/bin/bash
BACKUP_DIR="/home/ubuntu/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

docker exec restaurant_mysql mysqldump -u restaurant_app -p<密码> restaurant_rating > $BACKUP_DIR/backup_$DATE.sql

# 保留最近 7 天的备份
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
```

- [ ] **Step 2: 设置定时任务**

```bash
crontab -e
# 添加：0 3 * * * /home/ubuntu/backup.sh
```

---

## 执行顺序

Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6 → Task 7 → Task 8

每个 Task 完成后验证通过再进入下一个。
