<template>
  <header class="app-header">
    <div class="header-inner">
      <router-link to="/" class="logo">
        <span class="logo-icon">🍽</span>
        <span class="logo-text">餐厅评分</span>
      </router-link>
      <nav class="nav-links">
        <router-link to="/" class="nav-link">首页</router-link>
        <router-link to="/restaurant-list" class="nav-link">餐厅列表</router-link>
      </nav>
      <div class="header-right">
        <template v-if="isLoggedIn">
          <router-link v-if="isAdmin" to="/admin" class="nav-link">管理后台</router-link>
          <router-link to="/profile" class="nav-link">个人中心</router-link>
          <a class="nav-link" @click="handleLogout" style="cursor:pointer;">退出</a>
        </template>
        <template v-else>
          <router-link to="/login" class="nav-link">登录</router-link>
          <router-link to="/register" class="nav-link register-btn">注册</router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const router = useRouter()
const userStore = useUserStore()

const isLoggedIn = computed(() => userStore.isLoggedIn)
const isAdmin = computed(() => userStore.isAdmin)

function handleLogout() {
  userStore.logout()
  router.push('/')
}
</script>

<style scoped>
.app-header {
  background: #fff;
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 100;
}
.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}
.logo-icon { font-size: 24px; }
.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}
.nav-links {
  display: flex;
  gap: 24px;
}
.nav-link {
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.2s;
}
.nav-link:hover, .nav-link.router-link-active {
  color: var(--primary-color);
}
.register-btn {
  padding: 6px 16px;
  background: var(--primary-color);
  color: #fff;
  border-radius: 6px;
}
.register-btn:hover {
  color: #fff !important;
  opacity: 0.9;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
</style>
