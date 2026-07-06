const STORAGE_KEYS = {
  TOKEN: 'app_token',
  CURRENT_USER: 'app_current_user'
}

function get(key) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

function set(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.TOKEN)
}

export function setToken(token) {
  localStorage.setItem(STORAGE_KEYS.TOKEN, token)
}

export function clearToken() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN)
}

export function getCurrentUser() {
  return get(STORAGE_KEYS.CURRENT_USER)
}

export function setCurrentUser(user) {
  return set(STORAGE_KEYS.CURRENT_USER, user)
}

export function clearCurrentUser() {
  return remove(STORAGE_KEYS.CURRENT_USER)
}

// 清理旧的 Mock 数据
export function clearLegacyData() {
  const legacyKeys = [
    'app_users',
    'app_restaurants',
    'app_reviews',
    'app_favorites',
    'app_history'
  ]
  legacyKeys.forEach(key => {
    localStorage.removeItem(key)
  })
}

export { STORAGE_KEYS }
