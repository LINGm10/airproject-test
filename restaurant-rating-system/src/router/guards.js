import router from './index'

router.beforeEach((to, from, next) => {
  const userStr = localStorage.getItem('app_current_user')
  const user = userStr ? JSON.parse(userStr) : null

  if (to.path === '/admin' || to.path.startsWith('/admin/')) {
    if (!user || user.role !== 'admin') {
      next('/')
      return
    }
  }

  if (to.path === '/profile' || to.path.startsWith('/profile/')) {
    if (!user) {
      next({ path: '/login', query: { redirect: to.fullPath } })
      return
    }
  }

  next()
})
