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
          <p v-if="restaurant.phone" class="info-phone">📞 {{ restaurant.phone }}</p>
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
              <el-col :span="12"><RatingBars :rating="restaurant.rating" /></el-col>
              <el-col :span="12"><RadarChart :data="restaurant.rating" /></el-col>
            </el-row>
          </div>
          <div class="card">
            <h3 class="section-title">用户评价（{{ reviews.length }}）</h3>
            <div v-if="reviews.length">
              <ReviewCard v-for="r in reviews" :key="r.id" :review="r" @like="handleLike" />
              <div style="margin-top:16px;" v-if="reviews.length === 0"></div>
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

function fetchData() {
  loading.value = true
  const id = route.params.id
  restaurant.value = restaurantApi.getById(id)
  if (restaurant.value) {
    reviews.value = reviewApi.getByRestaurant(id)
    if (userStore.isLoggedIn) {
      isFavorited.value = favoriteApi.isFavorited(userStore.userId, id)
      historyApi.add(userStore.userId, id)
    }
  }
  loading.value = false
}

function toggleFavorite() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  const result = favoriteApi.toggle(userStore.userId, route.params.id)
  isFavorited.value = result.favorited
  ElMessage.success(result.favorited ? '已收藏' : '已取消收藏')
}

function handleLike(review) {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }
  const result = reviewApi.toggleLike(review.id, userStore.userId)
  if (result) {
    review.likes = result.likes
    if (result.liked) review.likedBy.push(userStore.userId)
    else review.likedBy = review.likedBy.filter(id => id !== userStore.userId)
  }
}

function submitReview() {
  if (!canSubmit.value) return
  const result = reviewApi.create({
    restaurantId: route.params.id,
    userId: userStore.userId,
    username: userStore.username,
    userAvatar: '',
    rating: { ...reviewForm.rating },
    overallScore: Number(((reviewForm.rating.taste + reviewForm.rating.environment + reviewForm.rating.service + reviewForm.rating.value) / 4).toFixed(1)),
    content: reviewForm.content,
    images: reviewForm.images,
    mealDate: reviewForm.mealDate,
    tags: { recommended: [], avoid: [] }
  })
  if (result.duplicate) {
    ElMessage.warning('你已经评价过这家餐厅了')
    return
  }
  ElMessage.success('评价已提交，等待审核')
  Object.assign(reviewForm, { rating: { taste: 0, environment: 0, service: 0, value: 0 }, content: '', images: [], mealDate: '' })
  fetchData()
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
