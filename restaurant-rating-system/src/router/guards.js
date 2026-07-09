import router from './index'

router.beforeEach((to, from, next) => {
  const userStr = localStorage.getItem('app_current_user')
  const user = userStr ? JSON.parse(userStr) : null

  if (!user && (to.path.startsWith('/admin') || to.path.startsWith('/profile'))) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else if (to.path.startsWith('/admin') && user?.role !== 'admin') {
    next({ path: '/' })
  } else {
    next()
  }
})
