import router from './index'
import { useUserStore } from '@/stores/userStore'
import { getCurrentUser } from '@/api/storage'

export function setupGuards() {
  router.beforeEach((to, from, next) => {
    const userStore = useUserStore()
    const user = getCurrentUser() || userStore.user

    if (to.meta.requiresAuth && !user) {
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else if (to.meta.requiresAdmin && user?.role !== 'admin') {
      next({ path: '/' })
    } else {
      next()
    }
  })
}
