<template>
  <div class="favorites">
    <h2 class="section-title">我的收藏</h2>
    <div v-if="restaurants.length">
      <el-row :gutter="16">
        <el-col v-for="r in restaurants" :key="r.id" :xs="24" :sm="12" style="margin-bottom:16px;">
          <el-card shadow="hover" @click="$router.push(`/restaurant/${r.id}`)" style="cursor:pointer;">
            <div class="fav-item">
              <div class="fav-info">
                <h4>{{ r.name }}</h4>
                <el-tag size="small">{{ r.category }}</el-tag>
                <span class="fav-score">{{ r.overallScore }}分</span>
              </div>
              <el-button size="small" type="danger" text @click.stop="removeFavorite(r.id)">取消收藏</el-button>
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
import { useUserStore } from '@/stores/userStore'
import { favoriteApi, restaurantApi } from '@/api'

const userStore = useUserStore()
const restaurants = ref([])

function loadFavorites() {
  const favs = favoriteApi.getByUser(userStore.userId)
  const all = restaurantApi.getAll()
  restaurants.value = favs.map(f => all.find(r => r.id === f.restaurantId)).filter(Boolean)
}

function removeFavorite(restaurantId) {
  favoriteApi.toggle(userStore.userId, restaurantId)
  loadFavorites()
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
