const STORAGE_KEYS = {
  USERS: 'app_users',
  RESTAURANTS: 'app_restaurants',
  REVIEWS: 'app_reviews',
  FAVORITES: 'app_favorites',
  HISTORY: 'app_history',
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

export function getUsers() {
  return get(STORAGE_KEYS.USERS) || []
}

export function setUsers(users) {
  return set(STORAGE_KEYS.USERS, users)
}

export function getRestaurants() {
  return get(STORAGE_KEYS.RESTAURANTS) || []
}

export function setRestaurants(restaurants) {
  return set(STORAGE_KEYS.RESTAURANTS, restaurants)
}

export function getReviews() {
  return get(STORAGE_KEYS.REVIEWS) || []
}

export function setReviews(reviews) {
  return set(STORAGE_KEYS.REVIEWS, reviews)
}

export function getFavorites() {
  return get(STORAGE_KEYS.FAVORITES) || []
}

export function setFavorites(favorites) {
  return set(STORAGE_KEYS.FAVORITES, favorites)
}

export function getHistory() {
  return get(STORAGE_KEYS.HISTORY) || []
}

export function setHistory(history) {
  return set(STORAGE_KEYS.HISTORY, history)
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

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => remove(key))
}

export { STORAGE_KEYS }
