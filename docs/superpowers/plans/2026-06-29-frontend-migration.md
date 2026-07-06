# Phase 3: 前端改造实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将前端从 LocalStorage Mock 数据改为调用真实后端 API，实现完整的前后端联调。

**Architecture:** 重构 `src/api/` 层为 Axios 请求封装，Pinia Store 改为调用 API，LocalStorage 仅保留 Token 和用户会话。前端通过 Vite proxy 将 `/api` 请求代理到后端 `localhost:3000`。

**Tech Stack:** Vue3, Vite, Axios, Element Plus, Pinia, ECharts

---

## 文件结构变更总览

```
src/
── api/
│   ├── index.js          # 重构：Axios 实例 + 所有 API 请求封装
│   ├── storage.js        # 精简：仅保留 Token/用户会话的 LocalStorage 操作
│   └── mockData.js       # 删除：不再需要
├── stores/
│   ├── userStore.js      # 修改：调用真实 API
│   ├── restaurantStore.js # 修改：调用真实 API
│   ├── reviewStore.js    # 修改：调用真实 API
│   └── adminStore.js     # 修改：调用真实 API
├── composables/
│   ├── useAuth.js        # 修改：适配新的 userStore
│   └── usePermission.js  # 保持不变
├── router/
│   ├── guards.js         # 修改：适配新的认证逻辑
│   └── index.js          # 保持不变
├── views/
│   ├── user/
│   │   ├── Login.vue     # 修改：对接真实登录 API
│   │   ├── Register.vue  # 修改：对接真实注册 API
│   │   ├── RestaurantList.vue  # 修改：对接真实列表 API
│   │   ├── RestaurantDetail.vue # 修改：对接真实详情+评价 API
│   │   └── Profile/      # 修改：对接真实个人中心 API
│   └── admin/            # 修改：对接真实管理后台 API
└── main.js               # 修改：移除 initMockData()
```

---

## Task 1: API 层重构

**Files:**
- Modify: `src/api/index.js` — 重写为 Axios 封装
- Modify: `src/api/storage.js` — 精简为 Token 存储
- Delete: `src/api/mockData.js`
- Modify: `src/main.js` — 移除 initMockData()

- [ ] **Step 1: 重写 src/api/index.js**

将现有的 LocalStorage 操作全部替换为 Axios 请求封装，包含：
- 创建 Axios 实例（baseURL: '/api'，自动附加 Token）
- 响应拦截器（401 自动跳转登录）
- authApi: register, login, logout, getMe, updateProfile, updatePassword
- restaurantApi: getList, getById, create, update, delete, toggleShelf
- reviewApi: getByRestaurant, getByUser, create, update, delete, toggleLike, getPending, updateStatus
- favoriteApi: getList, add, remove
- historyApi: getList, add
- adminApi: getUserList, toggleUserStatus, getStats, getScoreDistribution, getReviewTrend
- uploadApi: uploadImage

- [ ] **Step 2: 精简 src/api/storage.js**

仅保留以下方法：
- getToken() / setToken(token) / clearToken()
- getCurrentUser() / setCurrentUser(user) / clearCurrentUser()

删除所有餐厅/评价/收藏/历史的 LocalStorage 操作。

- [ ] **Step 3: 删除 src/api/mockData.js**

- [ ] **Step 4: 修改 src/main.js**

移除 `import { initMockData } from './api/mockData'` 和 `initMockData()` 调用。

- [ ] **Step 5: 配置 Vite 代理**

修改 `vite.config.js`，添加 devServer proxy：
```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true
    },
    '/uploads': {
      target: 'http://localhost:3000',
      changeOrigin: true
    }
  }
}
```

---

## Task 2: 认证模块改造

**Files:**
- Modify: `src/stores/userStore.js`
- Modify: `src/composables/useAuth.js`
- Modify: `src/router/guards.js`
- Modify: `src/views/user/Login.vue`
- Modify: `src/views/user/Register.vue`

- [ ] **Step 1: 重写 userStore.js**

- login() 调用 POST /api/auth/login，成功后存储 Token 和用户信息
- register() 调用 POST /api/auth/register
- logout() 清除 Token 和用户信息
- getMe() 调用 GET /api/auth/me
- updateProfile() 调用 PUT /api/auth/profile
- 移除所有 LocalStorage 直接操作，统一通过 storage.js

- [ ] **Step 2: 适配 useAuth.js**

确保 isLoggedIn, isAdmin, currentUser, userId 等计算属性正常工作。

- [ ] **Step 3: 适配路由守卫**

确保 requiresAuth 和 requiresAdmin 守卫通过 userStore 判断。

- [ ] **Step 4: 改造 Login.vue**

- 表单提交调用 userStore.login()
- 成功后存储 Token，跳转到首页或 redirect 页面
- 显示后端返回的错误信息

- [ ] **Step 5: 改造 Register.vue**

- 表单提交调用 userStore.register()
- 成功后自动登录
- 显示后端返回的错误信息

---

## Task 3: 餐厅列表和详情页改造

**Files:**
- Modify: `src/stores/restaurantStore.js`
- Modify: `src/views/user/RestaurantList.vue`
- Modify: `src/views/user/RestaurantDetail.vue`
- Modify: `src/views/user/Home.vue`

- [ ] **Step 1: 重写 restaurantStore.js**

- fetchList(params) 调用 GET /api/restaurants
- fetchById(id) 调用 GET /api/restaurants/:id
- 移除 LocalStorage 依赖

- [ ] **Step 2: 改造 RestaurantList.vue**

- 分页/筛选/排序/搜索通过 store.fetchList() 调用真实 API
- 确保参数正确传递（page, pageSize, keyword, category, area, sortBy）

- [ ] **Step 3: 改造 RestaurantDetail.vue**

- 餐厅详情通过 store.fetchById() 获取
- 评价列表通过 reviewStore.fetchByRestaurant() 获取
- 浏览记录通过 historyApi.add() 记录

- [ ] **Step 4: 改造 Home.vue**

- 首页推荐餐厅通过 restaurantApi.getList() 获取

---

## Task 4: 评价系统改造

**Files:**
- Modify: `src/stores/reviewStore.js`
- Modify: `src/components/common/ReviewCard.vue`
- Modify: `src/views/user/Profile/MyReviews.vue`

- [ ] **Step 1: 重写 reviewStore.js**

- fetchByRestaurant(id) 调用 GET /api/reviews/restaurant/:id
- fetchByUser() 调用 GET /api/reviews/user
- create(data) 调用 POST /api/reviews
- update(id, data) 调用 PUT /api/reviews/:id
- remove(id) 调用 DELETE /api/reviews/:id
- toggleLike(id) 调用 POST /api/reviews/:id/like

- [ ] **Step 2: 改造 ReviewCard.vue**

- 点赞功能调用 reviewStore.toggleLike()
- 编辑/删除按钮权限判断不变

- [ ] **Step 3: 改造 MyReviews.vue**

- 我的评价列表通过 reviewStore.fetchByUser() 获取

---

## Task 5: 收藏和浏览记录改造

**Files:**
- Modify: `src/views/user/Profile/Favorites.vue`
- Modify: `src/views/user/Profile/History.vue`
- Modify: `src/views/user/RestaurantDetail.vue`（收藏按钮）

- [ ] **Step 1: 改造 Favorites.vue**

- 收藏列表通过 favoriteApi.getList() 获取
- 取消收藏通过 favoriteApi.remove() 操作

- [ ] **Step 2: 改造 History.vue**

- 浏览记录通过 historyApi.getList() 获取

- [ ] **Step 3: 改造 RestaurantDetail.vue 收藏按钮**

- 收藏/取消通过 favoriteApi.add() / favoriteApi.remove() 操作
- 页面加载时检查是否已收藏

---

## Task 6: 管理后台改造

**Files:**
- Modify: `src/stores/adminStore.js`
- Modify: `src/views/admin/AdminOverview.vue`
- Modify: `src/views/admin/UserManage.vue`
- Modify: `src/views/admin/ReviewAudit.vue`
- Modify: `src/views/admin/RestaurantManage.vue`

- [ ] **Step 1: 重写 adminStore.js**

- fetchStats() 调用 GET /api/admin/stats
- getScoreDistribution() 调用 GET /api/admin/score-distribution
- getReviewTrend() 调用 GET /api/admin/review-trend
- getUserList() 调用 GET /api/admin/users
- toggleUserStatus(id) 调用 PATCH /api/admin/users/:id/disable

- [ ] **Step 2: 改造 AdminOverview.vue**

- 统计数据通过 adminStore.fetchStats() 获取
- 图表数据通过 getScoreDistribution() 和 getReviewTrend() 获取

- [ ] **Step 3: 改造 UserManage.vue**

- 用户列表通过 adminApi.getUserList() 获取
- 禁用/解禁通过 adminApi.toggleUserStatus() 操作

- [ ] **Step 4: 改造 ReviewAudit.vue**

- 待审核评价通过 reviewApi.getPending() 获取
- 审核通过/拒绝通过 reviewApi.updateStatus() 操作

- [ ] **Step 5: 改造 RestaurantManage.vue**

- 餐厅列表通过 restaurantApi.getAll() 获取
- 上下架通过 restaurantApi.toggleShelf() 操作
- 删除通过 restaurantApi.delete() 操作

---

## Task 7: 图片上传改造

**Files:**
- Modify: `src/components/common/ImageUploader.vue`
- Create: `src/api/upload.js`（或在 index.js 中添加）

- [ ] **Step 1: 改造 ImageUploader.vue**

- 图片选择后通过 FormData 上传到 POST /api/upload/image
- 上传成功后返回服务器 URL（/uploads/xxx.png）
- 替换原有的 base64 本地存储方式

- [ ] **Step 2: 更新评价发布流程**

- 评价中的图片字段改为存储服务器 URL 数组

---

## Task 8: 清理和联调

**Files:**
- Modify: `src/main.js`
- Modify: `src/api/storage.js`

- [ ] **Step 1: 清理 LocalStorage**

- 确认所有业务数据不再使用 LocalStorage
- 仅保留 Token 和当前用户信息的 LocalStorage 存储
- 清除旧的 Mock 数据 key（app_restaurants, app_reviews 等）

- [ ] **Step 2: 全局联调测试**

- 启动后端（localhost:3000）和前端（localhost:5173）
- 测试完整用户流程：注册→登录→浏览→评价→收藏→个人中心
- 测试管理后台流程：登录→统计→用户管理→评价审核→餐厅管理

---

## 执行顺序

Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6 → Task 7 → Task 8

每个 Task 完成后验证通过再进入下一个。
