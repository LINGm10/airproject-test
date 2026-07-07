import router from './index'

export function setupGuards() {
  router.beforeEach((to, from, next) => {
    const userStr = localStorage.getItem('app_current_user')
    const user = userStr ? JSON.parse(userStr) : null
    const isLoggedIn = !!user

    if (to.meta.requiresAuth && !isLoggedIn) {
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else {
      next()
    }
  })
}
