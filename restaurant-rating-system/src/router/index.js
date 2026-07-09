import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Home', component: () => import('@/views/user/Home.vue') },
  { path: '/restaurant-list', name: 'RestaurantList', component: () => import('@/views/user/RestaurantList.vue') },
  { path: '/restaurant/:id', name: 'RestaurantDetail', component: () => import('@/views/user/RestaurantDetail.vue') },
  { path: '/login', name: 'Login', component: () => import('@/views/user/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('@/views/user/Register.vue') },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/user/Profile/index.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: 'reviews' },
      { path: 'reviews', name: 'MyReviews', component: () => import('@/views/user/Profile/MyReviews.vue') },
      { path: 'favorites', name: 'Favorites', component: () => import('@/views/user/Profile/Favorites.vue') },
      { path: 'history', name: 'History', component: () => import('@/views/user/Profile/History.vue') }
    ]
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/Dashboard.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '', redirect: 'overview' },
      { path: 'overview', name: 'AdminOverview', component: () => import('@/views/admin/AdminOverview.vue') },
      { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/UserManage.vue') },
      { path: 'reviews', name: 'AdminReviews', component: () => import('@/views/admin/ReviewAudit.vue') },
      { path: 'restaurants', name: 'AdminRestaurants', component: () => import('@/views/admin/RestaurantManage.vue') }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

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

export default router
