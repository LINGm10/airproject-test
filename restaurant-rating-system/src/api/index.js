import axios from 'axios'
import { getToken, clearToken, getCurrentUser, setCurrentUser, clearCurrentUser } from './storage'
import router from '@/router'

// 创建 Axios 实例
const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器：自动附加 Token
request.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：401 自动跳转登录
request.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      clearToken()
      clearCurrentUser()
      router.push('/login')
    }
    return Promise.reject(error)
  }
)

// ==================== 字段映射工具 ====================
function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

function convertKeys(obj) {
  if (Array.isArray(obj)) return obj.map(convertKeys)
  if (obj && typeof obj === 'object') {
    const result = {}
    for (const key in obj) {
      result[snakeToCamel(key)] = convertKeys(obj[key])
    }
    return result
  }
  return obj
}

// ==================== 认证 API ====================
export const authApi = {
  async register(data) {
    const result = await request.post('/auth/register', data)
    return { ...result, user: convertKeys(result.user) }
  },
  async login(username, password) {
    const result = await request.post('/auth/login', { username, password })
    return { ...result, user: convertKeys(result.user) }
  },
  async getMe() {
    const result = await request.get('/auth/me')
    return { ...result, user: convertKeys(result.user) }
  },
  async updateProfile(data) {
    const result = await request.put('/auth/profile', data)
    return { ...result, user: convertKeys(result.user) }
  },
  async updatePassword(oldPassword, newPassword) {
    return await request.put('/auth/password', { oldPassword, newPassword })
  },
  logout() {
    clearToken()
    clearCurrentUser()
  }
}

// ==================== 餐厅 API ====================
export const restaurantApi = {
  async getList(params = {}) {
    const result = await request.get('/restaurants', { params })
    return { ...result, data: convertKeys(result.data) }
  },
  async getById(id) {
    const result = await request.get(`/restaurants/${id}`)
    return { ...result, restaurant: convertKeys(result.restaurant) }
  },
  async create(data) {
    const result = await request.post('/restaurants', data)
    return { ...result, restaurant: convertKeys(result.restaurant) }
  },
  async update(id, data) {
    const result = await request.put(`/restaurants/${id}`, data)
    return { ...result, restaurant: convertKeys(result.restaurant) }
  },
  async delete(id) {
    return await request.delete(`/restaurants/${id}`)
  },
  async toggleShelf(id) {
    const result = await request.patch(`/restaurants/${id}/shelf`)
    return { ...result, restaurant: convertKeys(result.restaurant) }
  },
  async getAll() {
    const result = await request.get('/restaurants', { params: { page: 1, pageSize: 1000 } })
    return { ...result, data: convertKeys(result.data) }
  }
}

// ==================== 评价 API ====================
export const reviewApi = {
  async getByRestaurant(restaurantId) {
    const result = await request.get(`/reviews/restaurant/${restaurantId}`)
    return { ...result, reviews: convertKeys(result.reviews) }
  },
  async getByUser() {
    const result = await request.get('/reviews/user')
    return { ...result, reviews: convertKeys(result.reviews) }
  },
  async create(data) {
    const result = await request.post('/reviews', data)
    return { ...result, review: convertKeys(result.review) }
  },
  async update(id, data) {
    const result = await request.put(`/reviews/${id}`, data)
    return { ...result, review: convertKeys(result.review) }
  },
  async delete(id) {
    return await request.delete(`/reviews/${id}`)
  },
  async toggleLike(id) {
    return await request.post(`/reviews/${id}/like`)
  },
  async getPending() {
    const result = await request.get('/reviews/pending')
    return { ...result, reviews: convertKeys(result.reviews) }
  },
  async updateStatus(id, status) {
    const result = await request.patch(`/reviews/${id}/status`, { status })
    return { ...result, review: convertKeys(result.review) }
  }
}

// ==================== 收藏 API ====================
export const favoriteApi = {
  async getList() {
    const result = await request.get('/favorites')
    return { ...result, favorites: convertKeys(result.favorites) }
  },
  async add(restaurantId) {
    return await request.post('/favorites', { restaurantId })
  },
  async remove(restaurantId) {
    return await request.delete(`/favorites/${restaurantId}`)
  }
}

// ==================== 浏览记录 API ====================
export const historyApi = {
  async getList() {
    const result = await request.get('/favorites/history')
    return { ...result, history: convertKeys(result.history) }
  },
  async add(restaurantId) {
    return await request.post('/favorites/history', { restaurantId })
  }
}

// ==================== 管理后台 API ====================
export const adminApi = {
  async getUserList() {
    const result = await request.get('/admin/users')
    return { ...result, users: convertKeys(result.users) }
  },
  async toggleUserStatus(id) {
    const result = await request.patch(`/admin/users/${id}/disable`)
    return { ...result, user: convertKeys(result.user) }
  },
  async getStats() {
    const result = await request.get('/admin/stats')
    return { ...result, stats: convertKeys(result.stats) }
  },
  async getScoreDistribution() {
    const result = await request.get('/admin/score-distribution')
    return { ...result, distribution: convertKeys(result.distribution) }
  },
  async getReviewTrend() {
    const result = await request.get('/admin/review-trend')
    return { ...result, trend: convertKeys(result.trend) }
  }
}

// ==================== 上传 API ====================
export const uploadApi = {
  async uploadImage(file) {
    const formData = new FormData()
    formData.append('image', file)
    return await request.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}
