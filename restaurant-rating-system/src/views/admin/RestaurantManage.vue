<template>
  <div class="restaurant-manage">
    <h2 class="page-title">餐厅管理</h2>
    <el-table :data="restaurants" stripe style="width:100%">
      <el-table-column prop="name" label="餐厅名称" width="160" />
      <el-table-column prop="category" label="菜系" width="100" />
      <el-table-column prop="area" label="区域" width="100" />
      <el-table-column prop="avgPrice" label="人均" width="80" />
      <el-table-column prop="overallScore" label="评分" width="80" />
      <el-table-column prop="reviewCount" label="评价数" width="80" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isOnShelf ? 'success' : 'info'" size="small">{{ row.isOnShelf ? '上架中' : '已下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button :type="row.isOnShelf ? 'warning' : 'success'" size="small" text @click="toggleShelf(row)">
            {{ row.isOnShelf ? '下架' : '上架' }}
          </el-button>
          <el-button type="danger" size="small" text @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { restaurantApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const restaurants = ref([])

async function loadRestaurants() {
  try {
    const result = await restaurantApi.getAll()
    restaurants.value = result.data || []
  } catch (error) {
    ElMessage.error('加载餐厅列表失败')
  }
}

async function toggleShelf(restaurant) {
  try {
    await restaurantApi.toggleShelf(restaurant.id)
    ElMessage.success(restaurant.isOnShelf ? '已下架' : '已上架')
    await loadRestaurants()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

async function handleDelete(restaurant) {
  try {
    await ElMessageBox.confirm(`确定删除餐厅「${restaurant.name}」吗？此操作不可恢复。`, '提示', { type: 'warning' })
    await restaurantApi.delete(restaurant.id)
    ElMessage.success('餐厅已删除')
    await loadRestaurants()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.error || '操作失败')
    }
  }
}

onMounted(loadRestaurants)
</script>
