import router from './index'
import { useUserStore } from '@/stores/userStore'

export function setupGuards() {
  router.beforeEach((to, from, next) => {
    const userStore = useUserStore()
    console.log('[Router Guard]', {
      to: to.path,
      isLoggedIn: userStore.isLoggedIn,
      user: userStore.user,
      requiresAuth: to.meta.requiresAuth,
      requiresAdmin: to.meta.requiresAdmin
    })
    if (to.meta.requiresAuth && !userStore.isLoggedIn) {
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else if (to.meta.requiresAdmin && userStore.user?.role !== 'admin') {
      console.log('[Router Guard] Admin check failed, redirecting to /')
      next({ path: '/' })
    } else {
      next()
    }
  })
}
