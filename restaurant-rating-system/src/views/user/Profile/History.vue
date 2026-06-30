<template>
  <div class="history">
    <h2 class="section-title">浏览记录</h2>
    <div v-if="restaurants.length">
      <el-timeline>
        <el-timeline-item v-for="item in historyList" :key="item.viewedAt" :timestamp="formatDateTime(item.viewedAt)" placement="top">
          <el-card shadow="hover" @click="$router.push(`/restaurant/${item.restaurantId}`)" style="cursor:pointer;">
            <h4>{{ getRestaurantName(item.restaurantId) }}</h4>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>
    <el-empty v-else description="暂无浏览记录" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { historyApi, restaurantApi } from '@/api'
import { formatDateTime } from '@/utils/date'

const userStore = useUserStore()
const historyList = ref([])
const restaurantMap = ref({})

function loadHistory() {
  historyList.value = historyApi.getByUser(userStore.userId)
  const all = restaurantApi.getAll()
  all.forEach(r => { restaurantMap.value[r.id] = r.name })
}

function getRestaurantName(id) {
  return restaurantMap.value[id] || '未知餐厅'
}

onMounted(loadHistory)
</script>
