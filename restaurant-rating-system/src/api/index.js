import { getUsers, setUsers, getRestaurants, setRestaurants, getReviews, setReviews, getFavorites, setFavorites, getHistory, setHistory, getCurrentUser, setCurrentUser, clearCurrentUser } from './storage'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export const authApi = {
  login(username, password) {
    const users = getUsers()
    const user = users.find(u => u.username === username && u.password === password)
    if (!user) return null
    if (user.isDisabled) return { disabled: true }
    setCurrentUser(user)
    return user
  },
  register(data) {
    const users = getUsers()
    if (users.find(u => u.username === data.username)) return { conflict: 'username' }
    if (users.find(u => u.email === data.email)) return { conflict: 'email' }
    const newUser = {
      id: generateId(),
      username: data.username,
      email: data.email,
      password: data.password,
      avatar: '',
      role: 'user',
      isDisabled: false,
      createdAt: new Date().toISOString()
    }
    users.push(newUser)
    setUsers(users)
    setCurrentUser(newUser)
    return newUser
  },
  logout() {
    clearCurrentUser()
  },
  getCurrent() {
    return getCurrentUser()
  },
  updateProfile(data) {
    const users = getUsers()
    const current = getCurrentUser()
    if (!current) return null
    const idx = users.findIndex(u => u.id === current.id)
    if (idx === -1) return null
    const updated = { ...users[idx], ...data }
    users[idx] = updated
    setUsers(users)
    setCurrentUser(updated)
    return updated
  }
}

export const restaurantApi = {
  getList({ page = 1, pageSize = 10, keyword = '', category = '', area = '', sortBy = 'default' } = {}) {
    let list = getRestaurants().filter(r => r.isOnShelf)
    if (keyword) list = list.filter(r => r.name.includes(keyword) || r.address.includes(keyword))
    if (category) list = list.filter(r => r.category === category)
    if (area) list = list.filter(r => r.area === area)
    if (sortBy === 'rating') list.sort((a, b) => b.overallScore - a.overallScore)
    else if (sortBy === 'price') list.sort((a, b) => a.avgPrice - b.avgPrice)
    else if (sortBy === 'reviews') list.sort((a, b) => b.reviewCount - a.reviewCount)
    const total = list.length
    const start = (page - 1) * pageSize
    const data = list.slice(start, start + pageSize)
    return { data, total, page, pageSize }
  },
  getById(id) {
    return getRestaurants().find(r => r.id === id) || null
  },
  updateRestaurant(id, data) {
    const list = getRestaurants()
    const idx = list.findIndex(r => r.id === id)
    if (idx === -1) return null
    list[idx] = { ...list[idx], ...data }
    setRestaurants(list)
    return list[idx]
  },
  deleteRestaurant(id) {
    const list = getRestaurants()
    const idx = list.findIndex(r => r.id === id)
    if (idx === -1) return false
    list.splice(idx, 1)
    setRestaurants(list)
    return true
  },
  getAll() {
    return getRestaurants()
  },
  getAllOnShelf() {
    return getRestaurants().filter(r => r.isOnShelf)
  }
}

export const reviewApi = {
  getByRestaurant(restaurantId) {
    return getReviews().filter(r => r.restaurantId === restaurantId && r.status === 'approved')
  },
  getByUser(userId) {
    return getReviews().filter(r => r.userId === userId)
  },
  create(data) {
    const reviews = getReviews()
    const existing = reviews.find(r => r.userId === data.userId && r.restaurantId === data.restaurantId)
    if (existing) return { duplicate: true }
    const newReview = {
      id: generateId(),
      ...data,
      likes: 0,
      likedBy: [],
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    reviews.push(newReview)
    setReviews(reviews)
    const restaurants = getRestaurants()
    const ridx = restaurants.findIndex(r => r.id === data.restaurantId)
    if (ridx !== -1) {
      const restReviews = reviews.filter(r => r.restaurantId === data.restaurantId && r.status === 'approved')
      const totalScore = restReviews.reduce((sum, r) => sum + r.overallScore, 0)
      restaurants[ridx].overallScore = restReviews.length > 0 ? Number((totalScore / restReviews.length).toFixed(1)) : 0
      restaurants[ridx].reviewCount = restReviews.length
      setRestaurants(restaurants)
    }
    return newReview
  },
  update(id, data) {
    const reviews = getReviews()
    const idx = reviews.findIndex(r => r.id === id)
    if (idx === -1) return null
    reviews[idx] = { ...reviews[idx], ...data, updatedAt: new Date().toISOString() }
    setReviews(reviews)
    return reviews[idx]
  },
  delete(id) {
    const reviews = getReviews()
    const idx = reviews.findIndex(r => r.id === id)
    if (idx === -1) return false
    reviews.splice(idx, 1)
    setReviews(reviews)
    return true
  },
  toggleLike(reviewId, userId) {
    const reviews = getReviews()
    const review = reviews.find(r => r.id === reviewId)
    if (!review) return null
    const hasLiked = review.likedBy.includes(userId)
    if (hasLiked) {
      review.likedBy = review.likedBy.filter(id => id !== userId)
      review.likes = Math.max(0, review.likes - 1)
    } else {
      review.likedBy.push(userId)
      review.likes += 1
    }
    setReviews(reviews)
    return { likes: review.likes, liked: !hasLiked }
  },
  getAll() {
    return getReviews()
  },
  getPending() {
    return getReviews().filter(r => r.status === 'pending')
  },
  approve(id) {
    return this.update(id, { status: 'approved' })
  },
  reject(id) {
    return this.update(id, { status: 'rejected' })
  }
}

export const favoriteApi = {
  getByUser(userId) {
    return getFavorites().filter(f => f.userId === userId)
  },
  toggle(userId, restaurantId) {
    const favorites = getFavorites()
    const existing = favorites.find(f => f.userId === userId && f.restaurantId === restaurantId)
    if (existing) {
      const idx = favorites.indexOf(existing)
      favorites.splice(idx, 1)
      setFavorites(favorites)
      return { favorited: false }
    } else {
      favorites.push({ userId, restaurantId, createdAt: new Date().toISOString() })
      setFavorites(favorites)
      return { favorited: true }
    }
  },
  isFavorited(userId, restaurantId) {
    return getFavorites().some(f => f.userId === userId && f.restaurantId === restaurantId)
  }
}

export const historyApi = {
  getByUser(userId) {
    return getHistory().filter(h => h.userId === userId).sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt))
  },
  add(userId, restaurantId) {
    const history = getHistory()
    const existing = history.find(h => h.userId === userId && h.restaurantId === restaurantId)
    if (existing) {
      existing.viewedAt = new Date().toISOString()
    } else {
      history.push({ userId, restaurantId, viewedAt: new Date().toISOString() })
    }
    setHistory(history)
  }
}

export const adminApi = {
  getUserList() {
    return getUsers()
  },
  toggleUserStatus(userId) {
    const users = getUsers()
    const user = users.find(u => u.id === userId)
    if (!user) return null
    user.isDisabled = !user.isDisabled
    setUsers(users)
    return user
  },
  getStats() {
    const users = getUsers().filter(u => u.role === 'user')
    const reviews = getReviews()
    const approved = reviews.filter(r => r.status === 'approved')
    const totalScore = approved.reduce((sum, r) => sum + r.overallScore, 0)
    return {
      totalUsers: users.length,
      totalReviews: reviews.length,
      avgScore: approved.length > 0 ? Number((totalScore / approved.length).toFixed(1)) : 0,
      pendingReviews: reviews.filter(r => r.status === 'pending').length,
      totalRestaurants: getRestaurants().length
    }
  },
  getScoreDistribution() {
    const reviews = getReviews().filter(r => r.status === 'approved')
    const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    reviews.forEach(r => {
      const star = Math.ceil(r.overallScore)
      if (star >= 1 && star <= 5) dist[star]++
    })
    return Object.entries(dist).map(([name, value]) => ({ name: name + '星', value }))
  },
  getReviewTrend() {
    const reviews = getReviews()
    const now = Date.now()
    const days = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now - i * 86400000)
      const label = `${d.getMonth() + 1}/${d.getDate()}`
      const count = reviews.filter(r => {
        const rd = new Date(r.createdAt)
        return rd.toDateString() === d.toDateString()
      }).length
      days.push({ date: label, count })
    }
    return days
  }
}
