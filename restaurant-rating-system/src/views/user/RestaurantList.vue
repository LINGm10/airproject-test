<template>
  <div class="restaurant-list page-container">
    <h1 class="page-title">餐厅列表</h1>
    <div class="filter-bar card">
      <el-input v-model="keyword" placeholder="搜索餐厅名称或地址" clearable style="width:260px" @clear="search" @keyup.enter="search">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="category" placeholder="菜系" clearable style="width:140px" @change="search">
        <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
      </el-select>
      <el-select v-model="area" placeholder="区域" clearable style="width:120px" @change="search">
        <el-option v-for="a in areas" :key="a" :label="a" :value="a" />
      </el-select>
      <el-select v-model="sortBy" placeholder="排序" style="width:130px" @change="search">
        <el-option label="默认排序" value="default" />
        <el-option label="评分最高" value="rating" />
        <el-option label="人均最低" value="price" />
        <el-option label="评价最多" value="reviews" />
      </el-select>
    </div>
    <el-row :gutter="20" style="margin-top:20px;">
      <el-col v-for="r in list" :key="r.id" :xs="24" :sm="12" :lg="8" style="margin-bottom:20px;">
        <el-card shadow="hover" class="restaurant-card" @click="$router.push(`/restaurant/${r.id}`)">
          <div class="card-cover">
            <el-image :src="r.coverImage || defaultCover" fit="cover" style="width:100%;height:180px;">
              <template #error><div class="image-placeholder">暂无图片</div></template>
            </el-image>
          </div>
          <div class="card-body">
            <h3 class="card-title">{{ r.name }}</h3>
            <div class="card-tags">
              <el-tag size="small">{{ r.category }}</el-tag>
              <el-tag size="small" type="info">{{ r.area }}</el-tag>
            </div>
            <div class="card-rating">
              <StarRating :score="r.overallScore" />
              <span class="card-reviews">{{ r.reviewCount }}条评价</span>
            </div>
            <div class="card-price">人均 ¥{{ r.avgPrice }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <div v-if="!list.length && !loading" class="empty-state">
      <el-empty description="没有找到相关餐厅" />
    </div>
    <div v-if="total > pageSize" class="pagination-wrap">
      <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="prev, pager, next" @current-change="loadData" background />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { useRestaurantStore } from '@/stores/restaurantStore'
import StarRating from '@/components/common/StarRating.vue'

const restaurantStore = useRestaurantStore()

const defaultCover = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><rect fill="#f0f2f5" width="400" height="200"/><text fill="#909399" font-size="16" x="160" y="105" text-anchor="middle">No Image</text></svg>')

const list = ref([])
const page = ref(1)
const pageSize = 12
const total = ref(0)
const loading = ref(false)
const keyword = ref('')
const category = ref('')
const area = ref('')
const sortBy = ref('default')

const categories = ['川菜', '粤菜', '东北菜', '江浙菜', '湘菜', '鲁菜', '日料', '韩餐', '西北菜', '闽菜', '徽菜', '云南菜', '泰国菜', '西餐', '小吃', '火锅', '素食', '台湾菜', '海鲜', '清真菜']
const areas = ['朝阳区', '海淀区', '东城区', '西城区', '丰台区']

async function loadData() {
  loading.value = true
  try {
    const result = await restaurantStore.fetchList({ page: page.value, pageSize, keyword: keyword.value, category: category.value, area: area.value, sortBy: sortBy.value })
    list.value = result.data
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function search() {
  page.value = 1
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.filter-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}
.restaurant-card { cursor: pointer; }
.card-cover .image-placeholder {
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  color: var(--text-muted);
  font-size: 14px;
}
.card-body { padding: 12px 0 0; }
.card-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}
.card-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}
.card-rating {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.card-reviews { font-size: 12px; color: var(--text-muted); }
.card-price { font-size: 14px; color: var(--danger-color); font-weight: 600; }
.empty-state { margin-top: 40px; }
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
