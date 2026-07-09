<template>
  <div class="overview">
    <h2 class="page-title">数据概览</h2>
    <el-row :gutter="20" style="margin-bottom:24px;">
      <el-col :xs="12" :sm="6" v-for="s in statItems" :key="s.label">
        <el-card shadow="hover">
          <div class="stat-item">
            <p class="stat-label">{{ s.label }}</p>
            <p class="stat-value">{{ s.value }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :xs="24" :lg="12">
        <el-card>
          <h3 class="section-title">评分分布</h3>
          <PieChart :data="pieData" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card>
          <h3 class="section-title">评价趋势（近 30 天）</h3>
          <LineChart :data="lineData" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/adminStore'
import { ElMessage } from 'element-plus'
import PieChart from '@/components/charts/PieChart.vue'
import LineChart from '@/components/charts/LineChart.vue'

const adminStore = useAdminStore()
const pieData = ref([])
const lineData = ref([])

const statItems = computed(() => [
  { label: '总用户数', value: adminStore.stats.totalUsers },
  { label: '总评价数', value: adminStore.stats.totalReviews },
  { label: '平均评分', value: adminStore.stats.avgScore },
  { label: '待审核', value: adminStore.stats.pendingReviews }
])

onMounted(async () => {
  try {
    await adminStore.fetchStats()
  } catch (error) {
    console.error('加载统计数据失败:', error)
    ElMessage.error('加载统计数据失败')
  }

  try {
    pieData.value = await adminStore.getScoreDistribution()
  } catch (error) {
    console.error('加载评分分布失败:', error)
  }

  try {
    lineData.value = await adminStore.getReviewTrend()
  } catch (error) {
    console.error('加载评价趋势失败:', error)
  }
})
</script>

<style scoped>
.stat-item {
  text-align: center;
  padding: 8px;
}
.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}
.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary-color);
}
</style>
