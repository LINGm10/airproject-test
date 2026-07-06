<template>
  <div class="history">
    <h2 class="section-title">浏览记录</h2>
    <div v-if="historyList.length">
      <el-timeline>
        <el-timeline-item v-for="item in historyList" :key="item.restaurantId" :timestamp="formatDateTime(item.viewedAt)" placement="top">
          <el-card shadow="hover" @click="$router.push(`/restaurant/${item.restaurantId}`)" style="cursor:pointer;">
            <h4>{{ item.name }}</h4>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>
    <el-empty v-else description="暂无浏览记录" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { historyApi } from '@/api'
import { formatDateTime } from '@/utils/date'
import { ElMessage } from 'element-plus'

const historyList = ref([])

async function loadHistory() {
  try {
    const result = await historyApi.getList()
    historyList.value = result.history || []
  } catch (error) {
    ElMessage.error('加载浏览记录失败')
  }
}

onMounted(loadHistory)
</script>
