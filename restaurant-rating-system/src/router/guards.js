import router from './index'
import { useUserStore } from '@/stores/userStore'

export function setupGuards() {
  router.beforeEach((to, from, next) => {
    const userStore = useUserStore()
    if (to.meta.requiresAuth && !userStore.isLoggedIn) {
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else if (to.meta.requiresAdmin && userStore.user?.role !== 'admin') {
      next({ path: '/' })
    } else {
      next()
    }
  })
}
