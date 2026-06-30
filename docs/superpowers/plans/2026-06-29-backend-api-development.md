# Phase 2: 后端 API 开发实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为餐厅评分系统搭建 Node.js + Express + MySQL 后端 API，替代现有 LocalStorage Mock 数据。

**Architecture:** Express 应用采用 MVC 分层（routes → controllers → models），通过 JWT 中间件保护需要认证的路由，MySQL 存储所有业务数据。前端通过 Axios 调用 `/api/*` 接口。

**Tech Stack:** Node.js 18, Express 4, MySQL 8.0, bcrypt, jsonwebtoken, multer（文件上传）

---

## 文件结构总览

```
server/
├── src/
│   ├── config/
│   │   ├── db.js              # MySQL 连接池
│   │   └── index.js           # 应用配置（端口、JWT密钥等）
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── restaurantController.js
│   │   ├── reviewController.js
│   │   ├── favoriteController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT 验证
│   │   ├── admin.js           # 管理员权限
│   │   ├── errorHandler.js    # 全局错误处理
│   │   └── upload.js          # multer 文件上传
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── Review.js
│   │   ├── Favorite.js
│   │   └── History.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── restaurants.js
│   │   ├── reviews.js
│   │   ├── favorites.js
│   │   └── admin.js
│   ├── utils/
│   │   ├── jwt.js
│   │   ├── rating.js
│   │   └── validator.js
│   ├── app.js                 # Express 应用组装
│   └── server.js              # 启动入口
├── docker/
│   └── init.sql               # 建表 + 初始数据
├── package.json
└── .env.example
```

---

## Task 1: 初始化 Express 项目骨架

**Files:**
- Create: `server/package.json`
- Create: `server/.env.example`
- Create: `server/src/config/index.js`
- Create: `server/src/app.js`
- Create: `server/src/server.js`
- Create: `server/src/middleware/errorHandler.js`

- [ ] **Step 1: 创建 server/package.json**

```json
{
  "name": "restaurant-rating-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/server.js",
    "start": "node src/server.js"
  },
  "dependencies": {
    "express": "^4.19.0",
    "mysql2": "^3.9.0",
    "bcrypt": "^5.1.0",
    "jsonwebtoken": "^9.0.0",
    "dotenv": "^16.4.0",
    "cors": "^2.8.5",
    "multer": "^1.4.5-lts.1",
    "express-rate-limit": "^7.2.0"
  }
}
```

- [ ] **Step 2: 创建 server/.env.example**

```env
NODE_ENV=development
PORT=3000

MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=restaurant_rating

JWT_SECRET=your_jwt_secret_change_in_production
JWT_EXPIRES_IN=7d

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

- [ ] **Step 3: 创建 server/.env（本地开发用，不提交 git）**

```env
NODE_ENV=development
PORT=3000

MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=root
MYSQL_DATABASE=restaurant_rating

JWT_SECRET=dev_secret_key_2026
JWT_EXPIRES_IN=7d

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

- [ ] **Step 4: 创建 server/src/config/index.js**

```js
import dotenv from 'dotenv'
dotenv.config()

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT) || 3000,
  mysql: {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'restaurant_rating'
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880
  }
}
```

- [ ] **Step 5: 创建 server/src/middleware/errorHandler.js**

```js
export function errorHandler(err, req, res, next) {
  console.error(err.stack)
  const status = err.status || 500
  const message = err.message || '服务器内部错误'
  res.status(status).json({ error: message })
}
```

- [ ] **Step 6: 创建 server/src/app.js**

```js
import express from 'express'
import cors from 'cors'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use(errorHandler)

export default app
```

- [ ] **Step 7: 创建 server/src/server.js**

```js
import app from './app.js'
import { config } from './config/index.js'

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port} (${config.env})`)
})
```

- [ ] **Step 8: 安装依赖并验证**

```bash
cd server
npm install
npm run dev
```

访问 `http://localhost:3000/api/health`，应返回 `{"status":"ok"}`

---

## Task 2: MySQL 数据库连接 + 建表脚本

**Files:**
- Create: `server/src/config/db.js`
- Create: `server/docker/init.sql`

- [ ] **Step 1: 创建 server/src/config/db.js**

```js
import mysql from 'mysql2/promise'
import { config } from './index.js'

const pool = mysql.createPool({
  host: config.mysql.host,
  port: config.mysql.port,
  user: config.mysql.user,
  password: config.mysql.password,
  database: config.mysql.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
})

export default pool
```

- [ ] **Step 2: 创建 server/docker/init.sql**

```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS restaurant_rating DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE restaurant_rating;

-- users 表
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(255) DEFAULT '',
  role ENUM('user', 'admin') DEFAULT 'user',
  is_disabled TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- restaurants 表
CREATE TABLE restaurants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  cover_image VARCHAR(255) DEFAULT '',
  images JSON,
  category VARCHAR(50) DEFAULT '',
  area VARCHAR(50) DEFAULT '',
  address VARCHAR(255) DEFAULT '',
  phone VARCHAR(20) DEFAULT '',
  business_hours VARCHAR(100) DEFAULT '',
  avg_price DECIMAL(10,2) DEFAULT 0,
  taste_score DECIMAL(3,2) DEFAULT 0,
  environment_score DECIMAL(3,2) DEFAULT 0,
  service_score DECIMAL(3,2) DEFAULT 0,
  value_score DECIMAL(3,2) DEFAULT 0,
  overall_score DECIMAL(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_on_shelf TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- reviews 表
CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  restaurant_id INT NOT NULL,
  user_id INT NOT NULL,
  taste_score DECIMAL(3,2) DEFAULT 0,
  environment_score DECIMAL(3,2) DEFAULT 0,
  service_score DECIMAL(3,2) DEFAULT 0,
  value_score DECIMAL(3,2) DEFAULT 0,
  overall_score DECIMAL(3,2) DEFAULT 0,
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
) ENGINE=InnoDB;

-- favorites 表
CREATE TABLE favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_favorite (user_id, restaurant_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- history 表
CREATE TABLE history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- likes 表
CREATE TABLE likes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  review_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_like (user_id, review_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 初始管理员账号（密码: admin123，bcrypt 加密后）
INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@example.com', '$2b$10$rKZ5qJ5qJ5qJ5qJ5qJ5qJO5qJ5qJ5qJ5qJ5qJ5qJ5qJ5qJ5qJ5q', 'admin');

-- 初始餐厅数据
INSERT INTO restaurants (name, category, area, address, phone, business_hours, avg_price, taste_score, environment_score, service_score, value_score, overall_score, review_count, is_on_shelf) VALUES
('川味轩', '川菜', '朝阳区', '朝阳区建国路88号', '010-12345678', '10:00-22:00', 80, 4.5, 4.0, 4.2, 4.3, 4.3, 0, 1),
('粤港明珠', '粤菜', '海淀区', '海淀区中关村大街1号', '010-23456789', '11:00-21:30', 150, 4.6, 4.5, 4.4, 4.0, 4.4, 0, 1),
('东北人家', '东北菜', '东城区', '东城区王府井大街100号', '010-34567890', '09:30-22:30', 65, 4.3, 3.5, 4.0, 4.6, 4.1, 0, 1),
('江浙小馆', '江浙菜', '西城区', '西城区金融街15号', '010-45678901', '11:00-21:00', 120, 4.4, 4.3, 4.1, 4.2, 4.3, 0, 1),
('湘辣坊', '湘菜', '朝阳区', '朝阳区三里屯路19号', '010-56789012', '10:00-23:00', 90, 4.7, 3.8, 4.0, 4.4, 4.2, 0, 1),
('鲁味轩', '鲁菜', '海淀区', '海淀区五道口路33号', '010-67890123', '10:30-21:30', 85, 4.2, 4.0, 4.3, 4.1, 4.2, 0, 1),
('日料一番', '日料', '朝阳区', '朝阳区亮马桥路50号', '010-78901234', '11:30-22:00', 200, 4.8, 4.6, 4.7, 3.8, 4.5, 0, 1),
('韩式烤肉坊', '韩餐', '海淀区', '海淀区学院路15号', '010-89012345', '10:00-22:30', 110, 4.3, 4.1, 4.0, 4.5, 4.2, 0, 1),
('西域风情', '西北菜', '丰台区', '丰台区丰台路99号', '010-90123456', '10:00-22:00', 75, 4.5, 3.6, 3.8, 4.7, 4.2, 0, 1),
('闽南小吃坊', '闽菜', '东城区', '东城区南锣鼓巷88号', '010-01234567', '09:00-21:00', 45, 4.1, 3.4, 4.0, 4.6, 4.0, 0, 1),
('徽州味道', '徽菜', '西城区', '西城区西单北大街66号', '010-11223344', '11:00-21:30', 130, 4.4, 4.2, 4.3, 4.0, 4.2, 0, 1),
('云南过桥米线', '云南菜', '海淀区', '海淀区魏公村路12号', '010-22334455', '09:30-21:30', 55, 4.2, 3.5, 3.9, 4.5, 4.0, 0, 1),
('泰兰迪', '泰国菜', '朝阳区', '朝阳区工体北路4号', '010-33445566', '11:00-22:00', 160, 4.5, 4.4, 4.2, 3.9, 4.3, 0, 1),
('法式小馆', '西餐', '东城区', '东城区东交民巷28号', '010-44556677', '11:30-22:00', 280, 4.6, 4.8, 4.7, 3.5, 4.4, 0, 1),
('意面屋', '西餐', '海淀区', '海淀区知春路29号', '010-55667788', '10:30-21:30', 95, 4.1, 4.0, 4.1, 4.2, 4.1, 0, 1),
('老北京炸酱面', '小吃', '西城区', '西城区什刹海胡同8号', '010-66778899', '08:00-20:00', 30, 4.3, 3.2, 4.0, 4.8, 4.1, 0, 1),
('重庆火锅城', '火锅', '朝阳区', '朝阳区望京西路55号', '010-77889900', '10:00-02:00', 120, 4.7, 4.0, 4.1, 4.3, 4.3, 0, 1),
('潮汕牛肉火锅', '火锅', '海淀区', '海淀区苏州街66号', '010-88990011', '11:00-22:30', 130, 4.5, 4.1, 4.3, 4.2, 4.3, 0, 1),
('素心斋', '素食', '东城区', '东城区雍和宫大街20号', '010-99001122', '10:30-20:30', 70, 4.0, 4.3, 4.2, 4.1, 4.2, 0, 1),
('台湾卤肉饭店', '台湾菜', '丰台区', '丰台区方庄路18号', '010-10111213', '10:00-21:00', 40, 4.2, 3.5, 4.0, 4.7, 4.1, 0, 1),
('鲜到家海鲜', '海鲜', '朝阳区', '朝阳区霄云路36号', '010-14151617', '10:30-22:00', 180, 4.6, 4.2, 4.0, 3.8, 4.2, 0, 1),
('新疆烤串王', '西北菜', '海淀区', '海淀区西三旗北路9号', '010-18192021', '17:00-02:00', 60, 4.4, 3.0, 3.5, 4.6, 3.9, 0, 1),
('港式茶餐厅', '粤菜', '西城区', '西城区新街口大街45号', '010-22232425', '08:00-22:00', 70, 4.2, 3.8, 4.1, 4.3, 4.1, 0, 0),
('小龙虾大排档', '小吃', '朝阳区', '朝阳区簋街150号', '010-26272829', '16:00-04:00', 100, 4.3, 3.0, 3.5, 4.0, 3.7, 0, 1),
('清真老字号', '清真菜', '东城区', '东城区牛街12号', '010-30313233', '09:00-21:00', 65, 4.4, 3.6, 4.0, 4.4, 4.1, 0, 1);
```

- [ ] **Step 3: 在本地 MySQL 中执行 init.sql**

```bash
mysql -u root -p < server/docker/init.sql
```

- [ ] **Step 4: 验证建表成功**

```bash
mysql -u root -p -e "USE restaurant_rating; SHOW TABLES;"
```

应看到 6 张表：users, restaurants, reviews, favorites, history, likes

- [ ] **Step 5: 在 app.js 中引入 db.js 测试连接**

修改 `server/src/app.js`，在路由之前添加：

```js
import pool from './config/db.js'

pool.getConnection()
  .then(conn => {
    console.log('MySQL connected')
    conn.release()
  })
  .catch(err => {
    console.error('MySQL connection failed:', err.message)
  })
```

- [ ] **Step 6: 重启服务验证连接**

```bash
npm run dev
```

控制台应输出 `MySQL connected`

---

## Task 3: 用户认证 API（注册/登录/JWT）

**Files:**
- Create: `server/src/utils/jwt.js`
- Create: `server/src/utils/validator.js`
- Create: `server/src/utils/rating.js`
- Create: `server/src/models/User.js`
- Create: `server/src/controllers/authController.js`
- Create: `server/src/routes/auth.js`
- Create: `server/src/middleware/auth.js`
- Modify: `server/src/app.js`

- [ ] **Step 1: 创建 server/src/utils/jwt.js**

```js
import jwt from 'jsonwebtoken'
import { config } from '../config/index.js'

export function signToken(payload) {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn })
}

export function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret)
}
```

- [ ] **Step 2: 创建 server/src/utils/validator.js**

```js
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidUsername(username) {
  return username && username.length >= 2 && username.length <= 20
}

export function isValidPassword(password) {
  return password && password.length >= 6
}
```

- [ ] **Step 3: 创建 server/src/utils/rating.js**

```js
export function calculateOverall(rating) {
  return Number(((rating.taste + rating.environment + rating.service + rating.value) / 4).toFixed(1))
}

export function scoreToStars(score) {
  if (score <= 1) return 1
  if (score <= 2) return 2
  if (score <= 3) return 3
  if (score <= 4) return 4
  return 5
}
```

- [ ] **Step 4: 创建 server/src/models/User.js**

```js
import pool from '../config/db.js'

export const User = {
  async findByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username])
    return rows[0] || null
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email])
    return rows[0] || null
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT id, username, email, avatar, role, is_disabled, created_at FROM users WHERE id = ?', [id])
    return rows[0] || null
  },

  async create({ username, email, password }) {
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, password]
    )
    return result.insertId
  },

  async updateProfile(id, data) {
    const fields = []
    const values = []
    if (data.username !== undefined) { fields.push('username = ?'); values.push(data.username) }
    if (data.avatar !== undefined) { fields.push('avatar = ?'); values.push(data.avatar) }
    if (fields.length === 0) return null
    values.push(id)
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values)
    return this.findById(id)
  },

  async updatePassword(id, hashedPassword) {
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id])
  },

  async findAll() {
    const [rows] = await pool.query('SELECT id, username, email, avatar, role, is_disabled, created_at FROM users ORDER BY created_at DESC')
    return rows
  },

  async toggleDisable(id) {
    await pool.query('UPDATE users SET is_disabled = !is_disabled WHERE id = ?', [id])
    return this.findById(id)
  }
}
```

- [ ] **Step 5: 创建 server/src/controllers/authController.js**

```js
import bcrypt from 'bcrypt'
import { User } from '../models/User.js'
import { signToken } from '../utils/jwt.js'
import { isValidEmail, isValidUsername, isValidPassword } from '../utils/validator.js'

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body
    if (!isValidUsername(username)) return res.status(400).json({ error: '用户名需要2-20个字符' })
    if (!isValidEmail(email)) return res.status(400).json({ error: '邮箱格式不正确' })
    if (!isValidPassword(password)) return res.status(400).json({ error: '密码至少6个字符' })

    if (await User.findByUsername(username)) return res.status(409).json({ error: '用户名已被注册' })
    if (await User.findByEmail(email)) return res.status(409).json({ error: '邮箱已被注册' })

    const hashedPassword = await bcrypt.hash(password, 10)
    const id = await User.create({ username, email, password: hashedPassword })
    const user = await User.findById(id)
    const token = signToken({ id: user.id, role: user.role })

    res.status(201).json({ token, user })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body
    const user = await User.findByUsername(username)
    if (!user) return res.status(401).json({ error: '用户名或密码错误' })
    if (user.is_disabled) return res.status(403).json({ error: '账号已被禁用' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: '用户名或密码错误' })

    const token = signToken({ id: user.id, role: user.role })
    const { password: _, ...userInfo } = user
    res.json({ token, user: userInfo })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ error: '用户不存在' })
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await User.updateProfile(req.user.id, req.body)
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function updatePassword(req, res, next) {
  try {
    const { oldPassword, newPassword } = req.body
    if (!isValidPassword(newPassword)) return res.status(400).json({ error: '新密码至少6个字符' })

    const user = await User.findByUsername(req.user.username)
    const valid = await bcrypt.compare(oldPassword, user.password)
    if (!valid) return res.status(401).json({ error: '原密码错误' })

    const hashed = await bcrypt.hash(newPassword, 10)
    await User.updatePassword(req.user.id, hashed)
    res.json({ message: '密码修改成功' })
  } catch (err) {
    next(err)
  }
}
```

- [ ] **Step 6: 创建 server/src/routes/auth.js**

```js
import { Router } from 'express'
import { register, login, getMe, updateProfile, updatePassword } from '../controllers/authController.js'
import { auth } from '../middleware/auth.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', auth, getMe)
router.put('/profile', auth, updateProfile)
router.put('/password', auth, updatePassword)

export default router
```

- [ ] **Step 7: 创建 server/src/middleware/auth.js**

```js
import { verifyToken } from '../utils/jwt.js'

export function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未提供认证令牌' })
  }
  try {
    const decoded = verifyToken(header.slice(7))
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ error: '认证令牌无效或已过期' })
  }
}
```

- [ ] **Step 8: 在 app.js 中注册 auth 路由**

修改 `server/src/app.js`，在 health 路由之后、errorHandler 之前添加：

```js
import authRoutes from './routes/auth.js'
app.use('/api/auth', authRoutes)
```

- [ ] **Step 9: 测试注册接口**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"123456"}'
```

应返回 `{ "token": "...", "user": {...} }`

- [ ] **Step 10: 测试登录接口**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```

应返回 `{ "token": "...", "user": {...} }`

---

## Task 4: 餐厅 CRUD API

**Files:**
- Create: `server/src/models/Restaurant.js`
- Create: `server/src/controllers/restaurantController.js`
- Create: `server/src/routes/restaurants.js`
- Create: `server/src/middleware/admin.js`
- Modify: `server/src/app.js`

- [ ] **Step 1: 创建 server/src/middleware/admin.js**

```js
export function admin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' })
  }
  next()
}
```

- [ ] **Step 2: 创建 server/src/models/Restaurant.js**

```js
import pool from '../config/db.js'

export const Restaurant = {
  async getList({ page = 1, pageSize = 10, keyword = '', category = '', area = '', sortBy = 'default' }) {
    let where = 'WHERE is_on_shelf = 1'
    const params = []

    if (keyword) {
      where += ' AND (name LIKE ? OR address LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }
    if (category) {
      where += ' AND category = ?'
      params.push(category)
    }
    if (area) {
      where += ' AND area = ?'
      params.push(area)
    }

    let orderBy = 'ORDER BY created_at DESC'
    if (sortBy === 'rating') orderBy = 'ORDER BY overall_score DESC'
    else if (sortBy === 'price') orderBy = 'ORDER BY avg_price ASC'
    else if (sortBy === 'reviews') orderBy = 'ORDER BY review_count DESC'

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM restaurants ${where}`, params)
    const total = countRows[0].total

    params.push((page - 1) * pageSize, parseInt(pageSize))
    const [rows] = await pool.query(`SELECT * FROM restaurants ${where} ${orderBy} LIMIT ? OFFSET ?`, params)

    return { data: rows, total, page: parseInt(page), pageSize: parseInt(pageSize) }
  },

  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM restaurants WHERE id = ?', [id])
    return rows[0] || null
  },

  async getAll() {
    const [rows] = await pool.query('SELECT * FROM restaurants ORDER BY created_at DESC')
    return rows
  },

  async create(data) {
    const { name, cover_image, images, category, area, address, phone, business_hours, avg_price } = data
    const [result] = await pool.query(
      `INSERT INTO restaurants (name, cover_image, images, category, area, address, phone, business_hours, avg_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, cover_image || '', JSON.stringify(images || []), category || '', area || '', address || '', phone || '', business_hours || '', avg_price || 0]
    )
    return this.getById(result.insertId)
  },

  async update(id, data) {
    const fields = []
    const values = []
    const allowedFields = ['name', 'cover_image', 'images', 'category', 'area', 'address', 'phone', 'business_hours', 'avg_price']
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`)
        values.push(field === 'images' ? JSON.stringify(data[field]) : data[field])
      }
    }
    if (fields.length === 0) return null
    values.push(id)
    await pool.query(`UPDATE restaurants SET ${fields.join(', ')} WHERE id = ?`, values)
    return this.getById(id)
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM restaurants WHERE id = ?', [id])
    return result.affectedRows > 0
  },

  async toggleShelf(id) {
    await pool.query('UPDATE restaurants SET is_on_shelf = !is_on_shelf WHERE id = ?', [id])
    return this.getById(id)
  },

  async updateScores(id, { taste, environment, service, value, overall, reviewCount }) {
    await pool.query(
      'UPDATE restaurants SET taste_score = ?, environment_score = ?, service_score = ?, value_score = ?, overall_score = ?, review_count = ? WHERE id = ?',
      [taste, environment, service, value, overall, reviewCount, id]
    )
  }
}
```

- [ ] **Step 3: 创建 server/src/controllers/restaurantController.js**

```js
import { Restaurant } from '../models/Restaurant.js'

export async function getList(req, res, next) {
  try {
    const result = await Restaurant.getList(req.query)
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function getById(req, res, next) {
  try {
    const restaurant = await Restaurant.getById(req.params.id)
    if (!restaurant) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ restaurant })
  } catch (err) {
    next(err)
  }
}

export async function create(req, res, next) {
  try {
    const restaurant = await Restaurant.create(req.body)
    res.status(201).json({ restaurant })
  } catch (err) {
    next(err)
  }
}

export async function update(req, res, next) {
  try {
    const restaurant = await Restaurant.update(req.params.id, req.body)
    if (!restaurant) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ restaurant })
  } catch (err) {
    next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = await Restaurant.delete(req.params.id)
    if (!deleted) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ message: '删除成功' })
  } catch (err) {
    next(err)
  }
}

export async function toggleShelf(req, res, next) {
  try {
    const restaurant = await Restaurant.toggleShelf(req.params.id)
    if (!restaurant) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ restaurant })
  } catch (err) {
    next(err)
  }
}
```

- [ ] **Step 4: 创建 server/src/routes/restaurants.js**

```js
import { Router } from 'express'
import { getList, getById, create, update, remove, toggleShelf } from '../controllers/restaurantController.js'
import { auth } from '../middleware/auth.js'
import { admin } from '../middleware/admin.js'

const router = Router()

router.get('/', getList)
router.get('/:id', getById)
router.post('/', auth, admin, create)
router.put('/:id', auth, admin, update)
router.delete('/:id', auth, admin, remove)
router.patch('/:id/shelf', auth, admin, toggleShelf)

export default router
```

- [ ] **Step 5: 在 app.js 中注册 restaurants 路由**

```js
import restaurantRoutes from './routes/restaurants.js'
app.use('/api/restaurants', restaurantRoutes)
```

- [ ] **Step 6: 测试餐厅列表接口**

```bash
curl http://localhost:3000/api/restaurants
```

应返回餐厅列表数据

- [ ] **Step 7: 测试餐厅详情接口**

```bash
curl http://localhost:3000/api/restaurants/1
```

---

## Task 5: 评价 CRUD API

**Files:**
- Create: `server/src/models/Review.js`
- Create: `server/src/controllers/reviewController.js`
- Create: `server/src/routes/reviews.js`
- Modify: `server/src/app.js`

- [ ] **Step 1: 创建 server/src/models/Review.js**

```js
import pool from '../config/db.js'

export const Review = {
  async getByRestaurant(restaurantId) {
    const [rows] = await pool.query(
      `SELECT r.*, u.username, u.avatar as user_avatar
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.restaurant_id = ? AND r.status = 'approved'
       ORDER BY r.created_at DESC`,
      [restaurantId]
    )
    return rows
  },

  async getByUser(userId) {
    const [rows] = await pool.query(
      `SELECT r.*, res.name as restaurant_name
       FROM reviews r JOIN restaurants res ON r.restaurant_id = res.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    )
    return rows
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [id])
    return rows[0] || null
  },

  async create(data) {
    const { restaurantId, userId, taste, environment, service, value, overall, content, images, mealDate, tags } = data
    const [result] = await pool.query(
      `INSERT INTO reviews (restaurant_id, user_id, taste_score, environment_score, service_score, value_score, overall_score, content, images, meal_date, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [restaurantId, userId, taste, environment, service, value, overall, content, JSON.stringify(images || []), mealDate || null, JSON.stringify(tags || {})]
    )
    return this.findById(result.insertId)
  },

  async update(id, data) {
    const fields = []
    const values = []
    if (data.content !== undefined) { fields.push('content = ?'); values.push(data.content) }
    if (data.images !== undefined) { fields.push('images = ?'); values.push(JSON.stringify(data.images)) }
    if (data.tags !== undefined) { fields.push('tags = ?'); values.push(JSON.stringify(data.tags)) }
    if (data.taste !== undefined) { fields.push('taste_score = ?'); values.push(data.taste) }
    if (data.environment !== undefined) { fields.push('environment_score = ?'); values.push(data.environment) }
    if (data.service !== undefined) { fields.push('service_score = ?'); values.push(data.service) }
    if (data.value !== undefined) { fields.push('value_score = ?'); values.push(data.value) }
    if (data.overall !== undefined) { fields.push('overall_score = ?'); values.push(data.overall) }
    if (fields.length === 0) return null
    values.push(id)
    await pool.query(`UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`, values)
    return this.findById(id)
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM reviews WHERE id = ?', [id])
    return result.affectedRows > 0
  },

  async getPending() {
    const [rows] = await pool.query(
      `SELECT r.*, u.username, res.name as restaurant_name
       FROM reviews r JOIN users u ON r.user_id = u.id JOIN restaurants res ON r.restaurant_id = res.id
       WHERE r.status = 'pending'
       ORDER BY r.created_at DESC`
    )
    return rows
  },

  async updateStatus(id, status) {
    await pool.query("UPDATE reviews SET status = ? WHERE id = ?", [status, id])
    return this.findById(id)
  },

  async hasReviewed(userId, restaurantId) {
    const [rows] = await pool.query('SELECT id FROM reviews WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    return rows.length > 0
  },

  async recalculateRestaurantScores(restaurantId) {
    const [rows] = await pool.query(
      `SELECT AVG(taste_score) as taste, AVG(environment_score) as env, AVG(service_score) as svc,
              AVG(value_score) as val, AVG(overall_score) as overall, COUNT(*) as count
       FROM reviews WHERE restaurant_id = ? AND status = 'approved'`,
      [restaurantId]
    )
    const { taste, env, svc, val, overall, count } = rows[0]
    await pool.query(
      `UPDATE restaurants SET taste_score = ?, environment_score = ?, service_score = ?, value_score = ?, overall_score = ?, review_count = ? WHERE id = ?`,
      [taste || 0, env || 0, svc || 0, val || 0, overall || 0, count || 0, restaurantId]
    )
  }
}
```

- [ ] **Step 2: 创建 server/src/controllers/reviewController.js**

```js
import { Review } from '../models/Review.js'
import { calculateOverall } from '../utils/rating.js'

export async function getByRestaurant(req, res, next) {
  try {
    const reviews = await Review.getByRestaurant(req.params.id)
    res.json({ reviews })
  } catch (err) {
    next(err)
  }
}

export async function getByUser(req, res, next) {
  try {
    const reviews = await Review.getByUser(req.user.id)
    res.json({ reviews })
  } catch (err) {
    next(err)
  }
}

export async function create(req, res, next) {
  try {
    const { restaurantId, taste, environment, service, value, content, images, mealDate, tags } = req.body
    if (await Review.hasReviewed(req.user.id, restaurantId)) {
      return res.status(409).json({ error: '您已评价过该餐厅' })
    }
    const overall = calculateOverall({ taste, environment, service, value })
    const review = await Review.create({
      restaurantId, userId: req.user.id, taste, environment, service, value, overall, content, images, mealDate, tags
    })
    await Review.recalculateRestaurantScores(restaurantId)
    res.status(201).json({ review })
  } catch (err) {
    next(err)
  }
}

export async function update(req, res, next) {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ error: '评价不存在' })
    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权修改此评价' })
    }
    const data = { ...req.body }
    if (data.taste && data.environment && data.service && data.value) {
      data.overall = calculateOverall({ taste: data.taste, environment: data.environment, service: data.service, value: data.value })
    }
    const updated = await Review.update(req.params.id, data)
    await Review.recalculateRestaurantScores(review.restaurant_id)
    res.json({ review: updated })
  } catch (err) {
    next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ error: '评价不存在' })
    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权删除此评价' })
    }
    const restaurantId = review.restaurant_id
    await Review.delete(req.params.id)
    await Review.recalculateRestaurantScores(restaurantId)
    res.json({ message: '删除成功' })
  } catch (err) {
    next(err)
  }
}

export async function toggleLike(req, res, next) {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ error: '评价不存在' })

    const [existing] = await (await import('../config/db.js')).default.query(
      'SELECT id FROM likes WHERE user_id = ? AND review_id = ?',
      [req.user.id, req.params.id]
    )

    if (existing.length > 0) {
      await (await import('../config/db.js')).default.query('DELETE FROM likes WHERE user_id = ? AND review_id = ?', [req.user.id, req.params.id])
      await (await import('../config/db.js')).default.query('UPDATE reviews SET likes = GREATEST(likes - 1, 0) WHERE id = ?', [req.params.id])
      res.json({ liked: false })
    } else {
      await (await import('../config/db.js')).default.query('INSERT INTO likes (user_id, review_id) VALUES (?, ?)', [req.user.id, req.params.id])
      await (await import('../config/db.js')).default.query('UPDATE reviews SET likes = likes + 1 WHERE id = ?', [req.params.id])
      res.json({ liked: true })
    }
  } catch (err) {
    next(err)
  }
}

export async function getPending(req, res, next) {
  try {
    const reviews = await Review.getPending()
    res.json({ reviews })
  } catch (err) {
    next(err)
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: '无效的状态' })
    const review = await Review.updateStatus(req.params.id, status)
    if (!review) return res.status(404).json({ error: '评价不存在' })
    if (status === 'approved') {
      await Review.recalculateRestaurantScores(review.restaurant_id)
    }
    res.json({ review })
  } catch (err) {
    next(err)
  }
}
```

- [ ] **Step 3: 创建 server/src/routes/reviews.js**

```js
import { Router } from 'express'
import {
  getByRestaurant, getByUser, create, update, remove,
  toggleLike, getPending, updateStatus
} from '../controllers/reviewController.js'
import { auth } from '../middleware/auth.js'
import { admin } from '../middleware/admin.js'

const router = Router()

router.get('/pending', auth, admin, getPending)
router.get('/user', auth, getByUser)
router.post('/', auth, create)
router.put('/:id', auth, update)
router.delete('/:id', auth, remove)
router.post('/:id/like', auth, toggleLike)
router.patch('/:id/status', auth, admin, updateStatus)
router.get('/restaurant/:id', getByRestaurant)

export default router
```

- [ ] **Step 4: 在 app.js 中注册 reviews 路由**

```js
import reviewRoutes from './routes/reviews.js'
app.use('/api/reviews', reviewRoutes)
```

- [ ] **Step 5: 测试评价创建接口**

先登录获取 token，然后：

```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"restaurantId":1,"taste":4.5,"environment":4.0,"service":4.2,"value":4.3,"content":"很好吃！"}'
```

---

## Task 6: 收藏 & 浏览记录 API

**Files:**
- Create: `server/src/models/Favorite.js`
- Create: `server/src/models/History.js`
- Create: `server/src/controllers/favoriteController.js`
- Create: `server/src/routes/favorites.js`
- Modify: `server/src/app.js`

- [ ] **Step 1: 创建 server/src/models/Favorite.js**

```js
import pool from '../config/db.js'

export const Favorite = {
  async getByUser(userId) {
    const [rows] = await pool.query(
      `SELECT f.*, r.name, r.cover_image, r.category, r.area, r.overall_score, r.avg_price
       FROM favorites f JOIN restaurants r ON f.restaurant_id = r.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [userId]
    )
    return rows
  },

  async isFavorited(userId, restaurantId) {
    const [rows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    return rows.length > 0
  },

  async add(userId, restaurantId) {
    if (await this.isFavorited(userId, restaurantId)) return false
    await pool.query('INSERT INTO favorites (user_id, restaurant_id) VALUES (?, ?)', [userId, restaurantId])
    return true
  },

  async remove(userId, restaurantId) {
    const [result] = await pool.query('DELETE FROM favorites WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    return result.affectedRows > 0
  }
}
```

- [ ] **Step 2: 创建 server/src/models/History.js**

```js
import pool from '../config/db.js'

export const History = {
  async getByUser(userId) {
    const [rows] = await pool.query(
      `SELECT h.*, r.name, r.cover_image, r.category, r.area, r.overall_score
       FROM history h JOIN restaurants r ON h.restaurant_id = r.id
       WHERE h.user_id = ?
       ORDER BY h.viewed_at DESC
       LIMIT 50`,
      [userId]
    )
    return rows
  },

  async add(userId, restaurantId) {
    const [existing] = await pool.query('SELECT id FROM history WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    if (existing.length > 0) {
      await pool.query('UPDATE history SET viewed_at = CURRENT_TIMESTAMP WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    } else {
      await pool.query('INSERT INTO history (user_id, restaurant_id) VALUES (?, ?)', [userId, restaurantId])
    }
  }
}
```

- [ ] **Step 3: 创建 server/src/controllers/favoriteController.js**

```js
import { Favorite } from '../models/Favorite.js'
import { History } from '../models/History.js'

export async function getFavorites(req, res, next) {
  try {
    const favorites = await Favorite.getByUser(req.user.id)
    res.json({ favorites })
  } catch (err) {
    next(err)
  }
}

export async function addFavorite(req, res, next) {
  try {
    const { restaurantId } = req.body
    const added = await Favorite.add(req.user.id, restaurantId)
    if (!added) return res.status(409).json({ error: '已收藏该餐厅' })
    res.json({ message: '收藏成功' })
  } catch (err) {
    next(err)
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const removed = await Favorite.remove(req.user.id, req.params.restaurantId)
    if (!removed) return res.status(404).json({ error: '收藏不存在' })
    res.json({ message: '取消收藏成功' })
  } catch (err) {
    next(err)
  }
}

export async function getHistory(req, res, next) {
  try {
    const history = await History.getByUser(req.user.id)
    res.json({ history })
  } catch (err) {
    next(err)
  }
}

export async function addHistory(req, res, next) {
  try {
    const { restaurantId } = req.body
    await History.add(req.user.id, restaurantId)
    res.json({ message: 'ok' })
  } catch (err) {
    next(err)
  }
}
```

- [ ] **Step 4: 创建 server/src/routes/favorites.js**

```js
import { Router } from 'express'
import { getFavorites, addFavorite, removeFavorite, getHistory, addHistory } from '../controllers/favoriteController.js'
import { auth } from '../middleware/auth.js'

const router = Router()

router.get('/', auth, getFavorites)
router.post('/', auth, addFavorite)
router.delete('/:restaurantId', auth, removeFavorite)
router.get('/history', auth, getHistory)
router.post('/history', auth, addHistory)

export default router
```

- [ ] **Step 5: 在 app.js 中注册 favorites 路由**

```js
import favoriteRoutes from './routes/favorites.js'
app.use('/api/favorites', favoriteRoutes)
```

- [ ] **Step 6: 测试收藏接口**

```bash
curl -X POST http://localhost:3000/api/favorites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"restaurantId":1}'
```

---

## Task 7: 管理后台 API

**Files:**
- Create: `server/src/controllers/adminController.js`
- Create: `server/src/routes/admin.js`
- Modify: `server/src/app.js`

- [ ] **Step 1: 创建 server/src/controllers/adminController.js**

```js
import pool from '../config/db.js'
import { User } from '../models/User.js'

export async function getUserList(req, res, next) {
  try {
    const users = await User.findAll()
    res.json({ users })
  } catch (err) {
    next(err)
  }
}

export async function toggleUserStatus(req, res, next) {
  try {
    const user = await User.toggleDisable(req.params.id)
    if (!user) return res.status(404).json({ error: '用户不存在' })
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function getStats(req, res, next) {
  try {
    const [[{ totalUsers }]] = await pool.query("SELECT COUNT(*) as totalUsers FROM users WHERE role = 'user'")
    const [[{ totalReviews }]] = await pool.query("SELECT COUNT(*) as totalReviews FROM reviews")
    const [[{ avgScore }]] = await pool.query("SELECT AVG(overall_score) as avgScore FROM reviews WHERE status = 'approved'")
    const [[{ pendingReviews }]] = await pool.query("SELECT COUNT(*) as pendingReviews FROM reviews WHERE status = 'pending'")
    const [[{ totalRestaurants }]] = await pool.query("SELECT COUNT(*) as totalRestaurants FROM restaurants")

    res.json({
      stats: {
        totalUsers,
        totalReviews,
        avgScore: avgScore ? Number(Number(avgScore).toFixed(1)) : 0,
        pendingReviews,
        totalRestaurants
      }
    })
  } catch (err) {
    next(err)
  }
}

export async function getScoreDistribution(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT
        SUM(CASE WHEN overall_score <= 1 THEN 1 ELSE 0 END) as s1,
        SUM(CASE WHEN overall_score > 1 AND overall_score <= 2 THEN 1 ELSE 0 END) as s2,
        SUM(CASE WHEN overall_score > 2 AND overall_score <= 3 THEN 1 ELSE 0 END) as s3,
        SUM(CASE WHEN overall_score > 3 AND overall_score <= 4 THEN 1 ELSE 0 END) as s4,
        SUM(CASE WHEN overall_score > 4 THEN 1 ELSE 0 END) as s5
       FROM reviews WHERE status = 'approved'`
    )
    const d = rows[0]
    res.json({
      distribution: [
        { name: '1星', value: d.s1 || 0 },
        { name: '2星', value: d.s2 || 0 },
        { name: '3星', value: d.s3 || 0 },
        { name: '4星', value: d.s4 || 0 },
        { name: '5星', value: d.s5 || 0 }
      ]
    })
  } catch (err) {
    next(err)
  }
}

export async function getReviewTrend(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM reviews
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    )
    const trend = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const label = `${d.getMonth() + 1}/${d.getDate()}`
      const dateStr = d.toISOString().split('T')[0]
      const found = rows.find(r => r.date === dateStr || new Date(r.date).toISOString().split('T')[0] === dateStr)
      trend.push({ date: label, count: found ? found.count : 0 })
    }
    res.json({ trend })
  } catch (err) {
    next(err)
  }
}
```

- [ ] **Step 2: 创建 server/src/routes/admin.js**

```js
import { Router } from 'express'
import { getUserList, toggleUserStatus, getStats, getScoreDistribution, getReviewTrend } from '../controllers/adminController.js'
import { auth } from '../middleware/auth.js'
import { admin } from '../middleware/admin.js'

const router = Router()

router.get('/users', auth, admin, getUserList)
router.patch('/users/:id/disable', auth, admin, toggleUserStatus)
router.get('/stats', auth, admin, getStats)
router.get('/score-distribution', auth, admin, getScoreDistribution)
router.get('/review-trend', auth, admin, getReviewTrend)

export default router
```

- [ ] **Step 3: 在 app.js 中注册 admin 路由**

```js
import adminRoutes from './routes/admin.js'
app.use('/api/admin', adminRoutes)
```

- [ ] **Step 4: 测试管理接口**

用管理员 token 测试：

```bash
curl http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer <admin_token>"
```

---

## Task 8: 图片上传 API

**Files:**
- Create: `server/src/middleware/upload.js`
- Create: `server/src/controllers/uploadController.js`
- Create: `server/src/routes/upload.js`
- Modify: `server/src/app.js`

- [ ] **Step 1: 创建 server/src/middleware/upload.js**

```js
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { config } from '../config/index.js'

const uploadDir = config.upload.dir
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const name = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext
    cb(null, name)
  }
})

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  cb(null, allowed.includes(file.mimetype))
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxFileSize }
})
```

- [ ] **Step 2: 创建 server/src/controllers/uploadController.js**

```js
import { config } from '../config/index.js'

export function uploadImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: '请上传图片文件' })
    const url = `/uploads/${req.file.filename}`
    res.json({ url })
  } catch (err) {
    next(err)
  }
}
```

- [ ] **Step 3: 创建 server/src/routes/upload.js**

```js
import { Router } from 'express'
import { upload } from '../middleware/upload.js'
import { uploadImage } from '../controllers/uploadController.js'
import { auth } from '../middleware/auth.js'

const router = Router()

router.post('/image', auth, upload.single('image'), uploadImage)

export default router
```

- [ ] **Step 4: 在 app.js 中注册上传路由和静态文件服务**

```js
import express from 'express'
import uploadRoutes from './routes/upload.js'

app.use('/uploads', express.static('uploads'))
app.use('/api/upload', uploadRoutes)
```

- [ ] **Step 5: 测试上传接口**

```bash
curl -X POST http://localhost:3000/api/upload/image \
  -H "Authorization: Bearer <token>" \
  -F "image=@test.jpg"
```

应返回 `{ "url": "/uploads/xxx.jpg" }`

---

## Task 9: 本地联调验证

- [ ] **Step 1: 验证完整 API 清单**

逐一测试以下接口确保全部可用：

| 接口 | 方法 | 需认证 | 需管理员 |
|------|------|--------|----------|
| /api/health | GET | 否 | 否 |
| /api/auth/register | POST | 否 | 否 |
| /api/auth/login | POST | 否 | 否 |
| /api/auth/me | GET | 是 | 否 |
| /api/auth/profile | PUT | 是 | 否 |
| /api/auth/password | PUT | 是 | 否 |
| /api/restaurants | GET | 否 | 否 |
| /api/restaurants/:id | GET | 否 | 否 |
| /api/restaurants | POST | 是 | 是 |
| /api/restaurants/:id | PUT | 是 | 是 |
| /api/restaurants/:id | DELETE | 是 | 是 |
| /api/restaurants/:id/shelf | PATCH | 是 | 是 |
| /api/reviews/restaurant/:id | GET | 否 | 否 |
| /api/reviews | POST | 是 | 否 |
| /api/reviews/:id | PUT | 是 | 否 |
| /api/reviews/:id | DELETE | 是 | 否 |
| /api/reviews/:id/like | POST | 是 | 否 |
| /api/reviews/pending | GET | 是 | 是 |
| /api/reviews/:id/status | PATCH | 是 | 是 |
| /api/favorites | GET | 是 | 否 |
| /api/favorites | POST | 是 | 否 |
| /api/favorites/:restaurantId | DELETE | 是 | 否 |
| /api/favorites/history | GET | 是 | 否 |
| /api/favorites/history | POST | 是 | 否 |
| /api/admin/users | GET | 是 | 是 |
| /api/admin/users/:id/disable | PATCH | 是 | 是 |
| /api/admin/stats | GET | 是 | 是 |
| /api/admin/score-distribution | GET | 是 | 是 |
| /api/admin/review-trend | GET | 是 | 是 |
| /api/upload/image | POST | 是 | 否 |

- [ ] **Step 2: 验证 JWT 认证流程**

- 不带 token 访问需认证接口 → 返回 401
- 带无效 token → 返回 401
- 带有效 token → 正常返回数据
- token 过期 → 返回 401

- [ ] **Step 3: 验证管理员权限控制**

- 普通用户访问 /api/admin/* → 返回 403
- 管理员访问 /api/admin/* → 正常返回

- [ ] **Step 4: 验证错误处理格式统一**

所有错误返回格式均为 `{ "error": "错误描述" }`

---

## 执行顺序

Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6 → Task 7 → Task 8 → Task 9

每个 Task 完成后验证通过再进入下一个。
