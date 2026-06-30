export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidUsername(username) {
  return username && username.length >= 2 && username.length <= 20
}

export function isValidPassword(password) {
  return password && password.length >= 6
}

export function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone)
}

export function isNotEmpty(value) {
  return value !== null && value !== undefined && String(value).trim() !== ''
}
