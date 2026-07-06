<template>
  <div class="user-manage">
    <h2 class="page-title">用户管理</h2>
    <el-table :data="users" stripe style="width:100%">
      <el-table-column prop="username" label="用户名" width="120" />
      <el-table-column prop="email" label="邮箱" width="200" />
      <el-table-column prop="role" label="角色" width="100">
        <template #default="{ row }">
          <el-tag :type="row.role === 'admin' ? 'danger' : 'info'" size="small">{{ row.role === 'admin' ? '管理员' : '用户' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isDisabled ? 'danger' : 'success'" size="small">{{ row.isDisabled ? '已禁用' : '正常' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="注册时间" width="180">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button v-if="row.role !== 'admin'" :type="row.isDisabled ? 'success' : 'danger'" size="small" text @click="toggleStatus(row)">
            {{ row.isDisabled ? '解禁' : '禁用' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminApi } from '@/api'
import { formatDateTime } from '@/utils/date'
import { ElMessage } from 'element-plus'

const users = ref([])

async function loadUsers() {
  try {
    const result = await adminApi.getUserList()
    users.value = result.users || []
  } catch (error) {
    ElMessage.error('加载用户列表失败')
  }
}

async function toggleStatus(user) {
  try {
    await adminApi.toggleUserStatus(user.id)
    ElMessage.success(user.isDisabled ? '已解禁' : '已禁用')
    await loadUsers()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

onMounted(loadUsers)
</script>
