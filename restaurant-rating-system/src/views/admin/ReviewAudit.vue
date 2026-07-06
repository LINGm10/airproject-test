<template>
  <div class="review-audit">
    <h2 class="page-title">评价审核</h2>
    <el-tabs v-model="tab" @tab-change="loadData">
      <el-tab-pane label="待审核" name="pending">
        <el-table v-if="pendingReviews.length" :data="pendingReviews" stripe style="width:100%">
          <el-table-column prop="username" label="用户" width="100" />
          <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
          <el-table-column label="综合评分" width="100">
            <template #default="{ row }">{{ row.overallScore }}</template>
          </el-table-column>
          <el-table-column label="餐厅" width="150">
            <template #default="{ row }">{{ row.restaurantName || '未知' }}</template>
          </el-table-column>
          <el-table-column prop="createdAt" label="提交时间" width="160">
            <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="160">
            <template #default="{ row }">
              <el-button type="success" size="small" @click="approve(row.id)">通过</el-button>
              <el-button type="danger" size="small" @click="reject(row.id)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-else description="暂无待审核评价" />
      </el-tab-pane>
      <el-tab-pane label="全部评价" name="all">
        <el-table :data="allReviews" stripe style="width:100%">
          <el-table-column prop="username" label="用户" width="100" />
          <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
          <el-table-column prop="overallScore" label="综合评分" width="100" />
          <el-table-column label="餐厅" width="150">
            <template #default="{ row }">{{ row.restaurantName || '未知' }}</template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'approved' ? 'success' : row.status === 'pending' ? 'warning' : 'danger'" size="small">
                {{ row.status === 'approved' ? '已通过' : row.status === 'pending' ? '待审核' : '已拒绝' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button type="danger" size="small" text @click="remove(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { reviewApi } from '@/api'
import { formatDateTime } from '@/utils/date'
import { ElMessage } from 'element-plus'

const tab = ref('pending')
const pendingReviews = ref([])
const allReviews = ref([])

async function loadData() {
  try {
    const pendingResult = await reviewApi.getPending()
    pendingReviews.value = pendingResult.reviews || []
  } catch (error) {
    ElMessage.error('加载待审核评价失败')
  }
}

async function approve(id) {
  try {
    await reviewApi.updateStatus(id, 'approved')
    ElMessage.success('评价已通过')
    await loadData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

async function reject(id) {
  try {
    await reviewApi.updateStatus(id, 'rejected')
    ElMessage.success('评价已拒绝')
    await loadData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

async function remove(id) {
  try {
    await reviewApi.delete(id)
    ElMessage.success('评价已删除')
    await loadData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

onMounted(loadData)
</script>
