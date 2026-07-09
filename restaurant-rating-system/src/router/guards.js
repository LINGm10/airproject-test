import router from './index'

router.beforeEach((to, from, next) => {
  const userStr = localStorage.getItem('app_current_user')
  const user = userStr ? JSON.parse(userStr) : null

  if (to.meta.requiresAuth && !user) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresAdmin && user?.role !== 'admin') {
    next({ path: '/' })
  } else {
    next()
  }
})
