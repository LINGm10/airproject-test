import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Home', component: () => import('@/views/user/Home.vue') },
  { path: '/restaurant-list', name: 'RestaurantList', component: () => import('@/views/user/RestaurantList.vue') },
  { path: '/restaurant/:id', name: 'RestaurantDetail', component: () => import('@/views/user/RestaurantDetail.vue') },
  { path: '/login', name: 'Login', component: () => import('@/views/user/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('@/views/user/Register.vue') },
  {
    path: '/profile',
    component: () => import('@/views/user/Profile/index.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: 'reviews' },
      { path: 'reviews', component: () => import('@/views/user/Profile/MyReviews.vue') },
      { path: 'favorites', component: () => import('@/views/user/Profile/Favorites.vue') },
      { path: 'history', component: () => import('@/views/user/Profile/History.vue') }
    ]
  },
  {
    path: '/admin',
    component: () => import('@/views/admin/Dashboard.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '', redirect: 'overview' },
      { path: 'overview', component: () => import('@/views/admin/AdminOverview.vue') },
      { path: 'users', component: () => import('@/views/admin/UserManage.vue') },
      { path: 'reviews', component: () => import('@/views/admin/ReviewAudit.vue') },
      { path: 'restaurants', component: () => import('@/views/admin/RestaurantManage.vue') }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
