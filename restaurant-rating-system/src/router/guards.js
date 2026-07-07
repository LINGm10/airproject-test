import router from './index'

export function setupGuards() {
  router.beforeEach((to, from, next) => {
    next()
  })
}
