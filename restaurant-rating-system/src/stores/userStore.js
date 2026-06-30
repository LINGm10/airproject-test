import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api'

export const useUserStore = defineStore('user', () => {
  const user = ref(authApi.getCurrent())

  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const username = computed(() => user.value?.username || '')
  const userId = computed(() => user.value?.id || '')

  function setUser(data) {
    user.value = data
  }

  function clearUser() {
    user.value = null
    authApi.logout()
  }

  async function login(username, password) {
    const result = authApi.login(username, password)
    if (result && !result.disabled) {
      user.value = result
      return { success: true }
    }
    if (result?.disabled) return { success: false, message: '账号已被禁用，请联系管理员' }
    return { success: false, message: '用户名或密码错误' }
  }

  async function register(data) {
    const result = authApi.register(data)
    if (result.conflict) {
      const field = result.conflict === 'username' ? '用户名' : '邮箱'
      return { success: false, message: `${field}已被注册` }
    }
    user.value = result
    return { success: true }
  }

  function logout() {
    clearUser()
  }

  function updateProfile(data) {
    const updated = authApi.updateProfile(data)
    if (updated) user.value = updated
    return updated
  }

  return { user, isLoggedIn, isAdmin, username, userId, setUser, clearUser, login, register, logout, updateProfile }
})
