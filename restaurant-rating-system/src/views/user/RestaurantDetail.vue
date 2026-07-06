<template>
  <div class="detail page-container">
    <div v-if="loading" class="text-center" style="padding:60px 0;"><el-icon class="is-loading" :size="32"><Loading /></el-icon></div>
    <template v-else-if="restaurant">
      <div class="detail-header card">
        <div class="header-info">
          <h1>{{ restaurant.name }}</h1>
          <div class="info-tags">
            <el-tag>{{ restaurant.category }}</el-tag>
            <el-tag type="info">{{ restaurant.area }}</el-tag>
            <el-tag v-if="restaurant.businessHours" type="warning">{{ restaurant.businessHours }}</el-tag>
          </div>
          <p class="info-address">{{ restaurant.address }}</p>
          <p v-if="restaurant.phone" class="info-phone">{{ restaurant.phone }}</p>
          <p class="info-price">人均：¥{{ restaurant.avgPrice }}</p>
        </div>
        <div class="header-score">
          <div class="overall-score">{{ restaurant.overallScore }}</div>
          <StarRating :score="restaurant.overallScore" />
          <span class="review-count">{{ restaurant.reviewCount }}条评价</span>
          <el-button v-if="userStore.isLoggedIn && !userStore.isAdmin" :type="isFavorited ? 'danger' : 'default'" plain @click="toggleFavorite">
            <el-icon><Star /></el-icon> {{ isFavorited ? '已收藏' : '收藏' }}
          </el-button>
        </div>
      </div>
      <el-row :gutter="20" style="margin-top:20px;">
        <el-col :xs="24" :lg="14">
          <div class="card" style="margin-bottom:20px;">
            <h3 class="section-title">四维评分</h3>
            <el-row :gutter="20">
              <el-col :span="12"><RatingBars :rating="ratingData" /></el-col>
              <el-col :span="12"><RadarChart :data="ratingData" /></el-col>
            </el-row>
          </div>
          <div class="card">
            <h3 class="section-title">用户评价（{{ reviews.length }}）</h3>
            <div v-if="reviews.length">
              <ReviewCard v-for="r in reviews" :key="r.id" :review="r" :is-liked="likedReviews.has(r.id)" @like="handleLike" />
            </div>
            <el-empty v-else description="暂无评价" />
          </div>
        </el-col>
        <el-col :xs="24" :lg="10">
          <div class="card" v-if="userStore.isLoggedIn && !userStore.isAdmin">
            <h3 class="section-title">发表评价</h3>
            <el-form :model="reviewForm" size="small" label-width="60px">
              <el-form-item label="口味"><el-rate v-model="reviewForm.rating.taste" :max="5" allow-half /></el-form-item>
              <el-form-item label="环境"><el-rate v-model="reviewForm.rating.environment" :max="5" allow-half /></el-form-item>
              <el-form-item label="服务"><el-rate v-model="reviewForm.rating.service" :max="5" allow-half /></el-form-item>
              <el-form-item label="性价比"><el-rate v-model="reviewForm.rating.value" :max="5" allow-half /></el-form-item>
              <el-form-item label="内容"><el-input v-model="reviewForm.content" type="textarea" :rows="3" placeholder="分享你的用餐体验..." /></el-form-item>
              <el-form-item label="用餐时间"><el-date-picker v-model="reviewForm.mealDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" /></el-form-item>
              <el-form-item label="图片"><ImageUploader v-model="reviewForm.images" /></el-form-item>
              <el-form-item>
                <el-button type="primary" @click="submitReview" :disabled="!canSubmit">提交评价</el-button>
              </el-form-item>
            </el-form>
          </div>
          <div class="card" v-else-if="!userStore.isLoggedIn" style="margin-top:20px;">
            <p class="text-center">请<router-link to="/login">登录</router-link>后发表评价</p>
          </div>
        </el-col>
      </el-row>
    </template>
    <el-empty v-else description="餐厅不存在" />
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { Loading, Star } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { restaurantApi, reviewApi, favoriteApi, historyApi } from '@/api'
import StarRating from '@/components/common/StarRating.vue'
import RatingBars from '@/components/common/RatingBars.vue'
import ReviewCard from '@/components/common/ReviewCard.vue'
import RadarChart from '@/components/charts/RadarChart.vue'
import ImageUploader from '@/components/common/ImageUploader.vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const userStore = useUserStore()

const loading = ref(true)
const restaurant = ref(null)
const reviews = ref([])
const isFavorited = ref(false)
const likedReviews = ref(new Set())

const reviewForm = reactive({
  rating: { taste: 0, environment: 0, service: 0, value: 0 },
  content: '',
  images: [],
  mealDate: ''
})

const canSubmit = computed(() => {
  const r = reviewForm.rating
  return r.taste > 0 && r.environment > 0 && r.service > 0 && r.value > 0 && reviewForm.content.trim()
})

const ratingData = computed(() => {
  if (!restaurant.value) return { taste: 0, environment: 0, service: 0, value: 0 }
  return {
    taste: restaurant.value.tasteScore || 0,
    environment: restaurant.value.environmentScore || 0,
    service: restaurant.value.serviceScore || 0,
    value: restaurant.value.valueScore || 0
  }
})

async function fetchData() {
  loading.value = true
  try {
    const id = route.params.id
    const result = await restaurantApi.getById(id)
    restaurant.value = result.restaurant

    if (restaurant.value) {
      const reviewResult = await reviewApi.getByRestaurant(id)
      reviews.value = reviewResult.reviews || []
      likedReviews.value = new Set(reviews.value.filter(r => r.liked).map(r => r.id))

      if (userStore.isLoggedIn) {
        try {
          const favResult = await favoriteApi.getList()
          isFavorited.value = favResult.favorites.some(f => f.restaurantId === parseInt(id))
        } catch {}

        try {
          await historyApi.add(parseInt(id))
        } catch {}
      }
    }
  } catch (error) {
    ElMessage.error('获取餐厅信息失败')
  } finally {
    loading.value = false
  }
}

async function toggleFavorite() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  try {
    if (isFavorited.value) {
      await favoriteApi.remove(route.params.id)
      isFavorited.value = false
      ElMessage.success('已取消收藏')
    } else {
      await favoriteApi.add(parseInt(route.params.id))
      isFavorited.value = true
      ElMessage.success('已收藏')
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

async function handleLike(review) {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  try {
    const result = await reviewApi.toggleLike(review.id)
    if (result.liked) {
      review.likes = (review.likes || 0) + 1
      likedReviews.value.add(review.id)
    } else {
      review.likes = Math.max(0, (review.likes || 0) - 1)
      likedReviews.value.delete(review.id)
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

async function submitReview() {
  if (!canSubmit.value) return
  try {
    await reviewApi.create({
      restaurantId: parseInt(route.params.id),
      taste: reviewForm.rating.taste,
      environment: reviewForm.rating.environment,
      service: reviewForm.rating.service,
      value: reviewForm.rating.value,
      content: reviewForm.content,
      images: reviewForm.images,
      mealDate: reviewForm.mealDate
    })
    ElMessage.success('评价已提交，等待审核')
    Object.assign(reviewForm, { rating: { taste: 0, environment: 0, service: 0, value: 0 }, content: '', images: [], mealDate: '' })
    await fetchData()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '提交失败')
  }
}

onMounted(fetchData)
</script>

<style scoped>
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}
.header-info h1 { font-size: 28px; margin-bottom: 12px; }
.info-tags { display: flex; gap: 8px; margin-bottom: 8px; }
.info-address, .info-phone, .info-price { font-size: 14px; color: var(--text-secondary); margin-bottom: 4px; }
.header-score {
  text-align: center;
  flex-shrink: 0;
}
.overall-score {
  font-size: 48px;
  font-weight: 700;
  color: var(--primary-color);
  line-height: 1;
}
.review-count { display: block; font-size: 13px; color: var(--text-muted); margin: 8px 0; }
@media (max-width: 768px) {
  .detail-header { flex-direction: column; }
  .header-info h1 { font-size: 22px; }
}
</style>
