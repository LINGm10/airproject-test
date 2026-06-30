# 餐厅评分系统 - 全栈迁移设计文档

## 项目概述

将现有纯前端餐厅评分系统（Vue3 + Vite + LocalStorage Mock 数据）迁移为全栈应用，部署到腾讯云服务器（Ubuntu 22.04, 2核4G, Docker），实现真实后端 API + MySQL 数据库持久化。

## 技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | Vue3 + Vite + Element Plus | 保持现有框架不变 |
| 后端 | Node.js + Express | 与前端同语言，开发效率高 |
| 数据库 | MySQL 8.0 | 关系型，适合结构化数据 |
| 反向代理 | Nginx | 静态文件托管 + API 反向代理 + HTTPS |
| 容器化 | Docker + Docker Compose | 3 容器编排 |
| 认证 | JWT + bcrypt | Token 认证 + 密码加密 |

## 架构设计

```
用户浏览器
    │
    ▼
Nginx (80/443)
    ├── 静态文件 ──→ Vue build 产物 (dist/)
    │
    └── /api/* ──→ Express (3000)
                        │
                        ▼
                    MySQL (3306)
```

### 容器清单

| 容器 | 镜像 | 端口 | 说明 |
|------|------|------|------|
| nginx | nginx:alpine | 80, 443 | 反向代理 + 静态文件 |
| app | node:18-alpine (自定义) | 3000 (内部) | Express API 服务 |
| mysql | mysql:8.0 | 3306 (内部) | 数据库 |

## 数据库设计

### users 表
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(255) DEFAULT '',
  role ENUM('user', 'admin') DEFAULT 'user',
  is_disabled TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### restaurants 表
```sql
CREATE TABLE restaurants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  cover_image VARCHAR(255),
  images JSON,
  category VARCHAR(50),
  area VARCHAR(50),
  address VARCHAR(255),
  phone VARCHAR(20),
  business_hours VARCHAR(100),
  avg_price DECIMAL(10,2),
  taste_score DECIMAL(3,2) DEFAULT 0,
  environment_score DECIMAL(3,2) DEFAULT 0,
  service_score DECIMAL(3,2) DEFAULT 0,
  value_score DECIMAL(3,2) DEFAULT 0,
  overall_score DECIMAL(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_on_shelf TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### reviews 表
```sql
CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  restaurant_id INT NOT NULL,
  user_id INT NOT NULL,
  taste_score DECIMAL(3,2),
  environment_score DECIMAL(3,2),
  service_score DECIMAL(3,2),
  value_score DECIMAL(3,2),
  overall_score DECIMAL(3,2),
  content TEXT,
  images JSON,
  meal_date DATE,
  tags JSON,
  likes INT DEFAULT 0,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_review (user_id, restaurant_id)
);
```

### favorites 表
```sql
CREATE TABLE favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_favorite (user_id, restaurant_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);
```

### history 表
```sql
CREATE TABLE history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);
```

### likes 表
```sql
CREATE TABLE likes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  review_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_like (user_id, review_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
);
```

## API 接口设计

### 认证模块
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户信息 |
| PUT | /api/auth/profile | 更新个人信息 |
| PUT | /api/auth/password | 修改密码 |

### 餐厅模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/restaurants | 餐厅列表（分页/筛选/排序/搜索） |
| GET | /api/restaurants/:id | 餐厅详情 |
| POST | /api/restaurants | 添加餐厅（管理员） |
| PUT | /api/restaurants/:id | 编辑餐厅（管理员） |
| DELETE | /api/restaurants/:id | 删除餐厅（管理员） |
| PATCH | /api/restaurants/:id/shelf | 上下架（管理员） |

### 评价模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/restaurants/:id/reviews | 获取餐厅评价列表 |
| POST | /api/reviews | 发布评价 |
| PUT | /api/reviews/:id | 编辑评价 |
| DELETE | /api/reviews/:id | 删除评价 |
| POST | /api/reviews/:id/like | 点赞评价 |
| GET | /api/reviews/pending | 待审核评价（管理员） |
| PATCH | /api/reviews/:id/status | 审核评价（管理员） |

### 收藏 & 浏览
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/favorites | 收藏餐厅 |
| DELETE | /api/favorites/:restaurantId | 取消收藏 |
| GET | /api/favorites | 我的收藏列表 |
| GET | /api/history | 浏览记录 |

### 管理模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/admin/users | 用户列表 |
| PATCH | /api/admin/users/:id/disable | 禁用/解禁用户 |
| GET | /api/admin/stats | 全局统计数据 |

## 项目目录结构

```
restaurant-rating-system/
├── client/                          # 前端（原 src/ 迁移至此）
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── netlify.toml
│
├── server/                          # 后端（新增）
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                # MySQL 连接配置
│   │   │   └── index.js             # 应用配置
│   │   ├── controllers/             # 请求处理
│   │   │   ├── authController.js
│   │   │   ├── restaurantController.js
│   │   │   ├── reviewController.js
│   │   │   ├── favoriteController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT 验证中间件
│   │   │   ├── admin.js             # 管理员权限中间件
│   │   │   ├── errorHandler.js      # 全局错误处理
│   │   │   └── rateLimiter.js       # 限流中间件
│   │   ├── models/                  # 数据模型
│   │   │   ├── User.js
│   │   │   ├── Restaurant.js
│   │   │   ├── Review.js
│   │   │   ├── Favorite.js
│   │   │   └── History.js
│   │   ├── routes/                  # 路由定义
│   │   │   ├── auth.js
│   │   │   ├── restaurants.js
│   │   │   ├── reviews.js
│   │   │   ├── favorites.js
│   │   │   └── admin.js
│   │   ├── utils/
│   │   │   ├── jwt.js               # JWT 工具
│   │   │   ├── rating.js            # 评分计算
│   │   │   └── validator.js         # 请求参数校验
│   │   ├── app.js                   # Express 应用
│   │   └── server.js                # 启动入口
│   ├── docker/
│   │   ── init.sql                 # 数据库初始化脚本
│   ├── package.json
│   └── Dockerfile
│
├── docker/
│   └── nginx/
│       ├── nginx.conf               # Nginx 主配置
│       └── default.conf             # 站点配置
│
├── docker-compose.yml               # 容器编排
├── .env.example                     # 环境变量模板
└── README.md
```

## 实施步骤

### Phase 1：服务器环境准备
1. SSH 登录腾讯云服务器
2. 安装 Docker + Docker Compose
3. 开放防火墙端口（80, 443, 22）
4. 配置域名解析（如果有域名）

### Phase 2：后端 API 开发（Express + MySQL）
5. 创建 `server/` 目录，初始化 Express 项目
6. 设计 MySQL 数据库表结构（users, restaurants, reviews, favorites, history, likes）
7. 实现用户认证（注册/登录/JWT/密码加密）
8. 实现餐厅 CRUD API（列表、详情、搜索、筛选）
9. 实现评价 CRUD API（发布、编辑、删除、审核）
10. 实现收藏、点赞、浏览记录 API
11. 实现管理后台 API（用户管理、评价审核、餐厅管理、统计）

### Phase 3：前端改造（对接真实 API）
12. 重构 `src/api/` 层，将 Mock 调用改为 Axios 请求真实接口
13. 改造登录/注册页面，对接 JWT 认证
14. 改造图片上传，改为上传到服务器
15. 移除 LocalStorage 数据持久化逻辑（改为服务端存储）
16. 保留 LocalStorage 仅存 Token 和用户会话

### Phase 4：Docker 容器化部署
17. 编写后端 Dockerfile
18. 编写 MySQL 初始化脚本（建表 + 导入初始数据）
19. 编写 Nginx 配置（反向代理 + 静态文件 + HTTPS）
20. 编写 docker-compose.yml（3 个服务编排）
21. 前端 build 产物放入 Nginx 容器

### Phase 5：安全 & 优化
22. 配置 HTTPS（Let's Encrypt 免费证书）
23. 添加 API 限流（express-rate-limit）
24. 添加 CORS 配置
25. 环境变量管理（.env 文件，不提交敏感信息）
26. 数据库定时备份脚本

## 环境变量

```env
# 服务器
NODE_ENV=production
PORT=3000

# MySQL
MYSQL_HOST=mysql
MYSQL_PORT=3306
MYSQL_USER=restaurant_app
MYSQL_PASSWORD=<自定义强密码>
MYSQL_DATABASE=restaurant_rating

# JWT
JWT_SECRET=<自定义随机字符串>
JWT_EXPIRES_IN=7d

# 文件上传
UPLOAD_DIR=/app/uploads
MAX_FILE_SIZE=5242880

# Nginx
DOMAIN=<你的域名或服务器IP>
```

## 注意事项

1. **密码安全**：使用 bcrypt 加密存储，不再明文保存
2. **JWT 存储**：前端仅将 Token 存在 LocalStorage，用户数据从 API 获取
3. **图片存储**：上传到服务器本地磁盘（后续可迁移到腾讯云 COS）
4. **数据迁移**：现有 Mock 数据通过初始化脚本导入 MySQL
5. **跨域问题**：开发环境配置 CORS，生产环境通过 Nginx 同源解决
6. **数据库备份**：使用 mysqldump 定时备份到本地或云存储

---

**文档版本**: v1.0
**创建日期**: 2026-06-29
**适用场景**: 腾讯云服务器全栈部署、Docker 容器化
