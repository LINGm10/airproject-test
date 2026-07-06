import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api'
import { getToken, setToken, getCurrentUser, setCurrentUser, clearCurrentUser } from '@/api/storage'

export const useUserStore = defineStore('user', () => {
  const user = ref(getCurrentUser())
  const token = ref(getToken())

  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const username = computed(() => user.value?.username || '')
  const userId = computed(() => user.value?.id || '')

  function setUser(data) {
    user.value = data
    setCurrentUser(data)
  }

  function setTokenData(t) {
    token.value = t
    setToken(t)
  }

  function clearUser() {
    user.value = null
    token.value = null
    clearCurrentUser()
    authApi.logout()
  }

  async function login(username, password) {
    try {
      const result = await authApi.login(username, password)
      setTokenData(result.token)
      setUser(result.user)
      return { success: true }
    } catch (error) {
      const msg = error.response?.data?.error || '登录失败'
      return { success: false, message: msg }
    }
  }

  async function register(data) {
    try {
      const result = await authApi.register(data)
      setTokenData(result.token)
      setUser(result.user)
      return { success: true }
    } catch (error) {
      const msg = error.response?.data?.error || '注册失败'
      return { success: false, message: msg }
    }
  }

  async function fetchMe() {
    try {
      const result = await authApi.getMe()
      setUser(result.user)
      return result.user
    } catch {
      clearUser()
      return null
    }
  }

  function logout() {
    clearUser()
  }

  async function updateProfile(data) {
    try {
      const result = await authApi.updateProfile(data)
      setUser(result.user)
      return result.user
    } catch (error) {
      return null
    }
  }

  async function updatePassword(oldPassword, newPassword) {
    try {
      await authApi.updatePassword(oldPassword, newPassword)
      return { success: true }
    } catch (error) {
      const msg = error.response?.data?.error || '修改失败'
      return { success: false, message: msg }
    }
  }

  return { user, token, isLoggedIn, isAdmin, username, userId, setUser, clearUser, login, register, fetchMe, logout, updateProfile, updatePassword }
})
