<template>
  <div class="profile page-container">
    <h1 class="page-title">个人中心</h1>
    <el-row :gutter="20">
      <el-col :xs="24" :sm="6">
        <div class="profile-sidebar card">
          <div class="avatar-wrap">
            <el-avatar :size="72" :icon="UserFilled" />
            <h3>{{ userStore.username }}</h3>
            <p class="user-role">{{ userStore.isAdmin ? '管理员' : '普通用户' }}</p>
          </div>
          <el-menu :default-active="activeMenu" class="profile-menu" @select="handleMenuSelect">
            <el-menu-item index="/profile/reviews"><el-icon><Edit /></el-icon>我的评价</el-menu-item>
            <el-menu-item index="/profile/favorites"><el-icon><Star /></el-icon>我的收藏</el-menu-item>
            <el-menu-item index="/profile/history"><el-icon><Clock /></el-icon>浏览记录</el-menu-item>
          </el-menu>
        </div>
      </el-col>
      <el-col :xs="24" :sm="18">
        <div class="profile-content card">
          <router-view />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { UserFilled, Edit, Star, Clock } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

function handleMenuSelect(index) {
  router.push(index)
}
</script>

<style scoped>
.profile-sidebar {
  text-align: center;
  padding: 24px;
}
.avatar-wrap { margin-bottom: 20px; }
.avatar-wrap h3 { margin-top: 12px; font-size: 18px; }
.user-role { font-size: 13px; color: var(--text-muted); margin-top: 4px; }
.profile-menu { border-right: none; }
.profile-content { min-height: 300px; }
@media (max-width: 768px) {
  .profile-sidebar { margin-bottom: 20px; }
}
</style>
