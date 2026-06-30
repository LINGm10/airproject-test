import { computed } from 'vue'
import { useUserStore } from '@/stores/userStore'

export function useAuth() {
  const userStore = useUserStore()

  const isLoggedIn = computed(() => userStore.isLoggedIn)
  const isAdmin = computed(() => userStore.isAdmin)
  const currentUser = computed(() => userStore.user)
  const username = computed(() => userStore.username)
  const userId = computed(() => userStore.userId)

  function requireAuth() {
    if (!isLoggedIn.value) {
      return false
    }
    return true
  }

  function requireAdmin() {
    return isLoggedIn.value && isAdmin.value
  }

  return { isLoggedIn, isAdmin, currentUser, username, userId, requireAuth, requireAdmin }
}
