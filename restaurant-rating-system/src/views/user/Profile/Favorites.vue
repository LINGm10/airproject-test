<template>
  <div class="favorites">
    <h2 class="section-title">我的收藏</h2>
    <div v-if="favorites.length">
      <el-row :gutter="16">
        <el-col v-for="f in favorites" :key="f.restaurantId" :xs="24" :sm="12" style="margin-bottom:16px;">
          <el-card shadow="hover" @click="$router.push(`/restaurant/${f.restaurantId}`)" style="cursor:pointer;">
            <div class="fav-item">
              <div class="fav-info">
                <h4>{{ f.name }}</h4>
                <el-tag size="small">{{ f.category }}</el-tag>
                <span class="fav-score">{{ f.overallScore }}分</span>
              </div>
              <el-button size="small" type="danger" text @click.stop="removeFavorite(f.restaurantId)">取消收藏</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    <el-empty v-else description="暂无收藏" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { favoriteApi } from '@/api'
import { ElMessage } from 'element-plus'

const favorites = ref([])

async function loadFavorites() {
  try {
    const result = await favoriteApi.getList()
    favorites.value = result.favorites || []
  } catch (error) {
    ElMessage.error('加载收藏失败')
  }
}

async function removeFavorite(restaurantId) {
  try {
    await favoriteApi.remove(restaurantId)
    ElMessage.success('已取消收藏')
    await loadFavorites()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

onMounted(loadFavorites)
</script>

<style scoped>
.fav-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.fav-info {
  display: flex;
  align-items: center;
  gap: 10px;
}
.fav-info h4 { font-size: 16px; }
.fav-score { font-size: 14px; color: var(--primary-color); font-weight: 600; }
</style>
