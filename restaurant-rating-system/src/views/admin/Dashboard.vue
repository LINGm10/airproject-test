<template>
  <div class="admin-layout">
    <div class="admin-sidebar">
      <h2 class="admin-logo">管理后台</h2>
      <el-menu :default-active="activeMenu" router background-color="#304156" text-color="#bfcbd9" active-text-color="#409EFF">
        <el-menu-item index="/admin/overview"><el-icon><DataAnalysis /></el-icon>数据概览</el-menu-item>
        <el-menu-item index="/admin/users"><el-icon><User /></el-icon>用户管理</el-menu-item>
        <el-menu-item index="/admin/reviews"><el-icon><Edit /></el-icon>评价审核</el-menu-item>
        <el-menu-item index="/admin/restaurants"><el-icon><Shop /></el-icon>餐厅管理</el-menu-item>
      </el-menu>
    </div>
    <div class="admin-main">
      <div class="admin-header">
        <span class="admin-breadcrumb">管理后台</span>
        <el-button text @click="goBack">返回前台</el-button>
      </div>
      <div class="admin-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DataAnalysis, User, Edit, Shop } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const activeMenu = computed(() => route.path)

onMounted(() => {
  const userStr = localStorage.getItem('app_current_user')
  const user = userStr ? JSON.parse(userStr) : null
  if (!user || user.role !== 'admin') {
    ElMessage.error('无权访问管理后台')
    router.push('/')
  }
})

function goBack() {
  router.push('/')
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: calc(100vh - 60px - 60px);
}
.admin-sidebar {
  width: 220px;
  background: #304156;
  flex-shrink: 0;
}
.admin-logo {
  color: #fff;
  font-size: 16px;
  text-align: center;
  padding: 20px 0;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}
.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.admin-header {
  padding: 12px 24px;
  background: #fff;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.admin-breadcrumb { font-size: 14px; color: var(--text-secondary); }
.admin-content {
  flex: 1;
  padding: 24px;
  background: var(--bg-color);
}
.admin-sidebar :deep(.el-menu) { border-right: none; }
</style>
