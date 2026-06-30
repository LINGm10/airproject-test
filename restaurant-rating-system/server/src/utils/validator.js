export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidUsername(username) {
  return username && username.length >= 2 && username.length <= 20
}

export function isValidPassword(password) {
  return password && password.length >= 6
}
