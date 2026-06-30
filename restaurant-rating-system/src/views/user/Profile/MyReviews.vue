<template>
  <div class="my-reviews">
    <h2 class="section-title">我的评价</h2>
    <div v-if="reviews.length">
      <ReviewCard v-for="r in reviews" :key="r.id" :review="r" :show-actions="true" @edit="handleEdit" @delete="handleDelete" />
    </div>
    <el-empty v-else description="暂无评价" />
    <el-dialog v-model="editDialog" title="编辑评价" width="500px">
      <el-form :model="editForm" size="small" label-width="60px">
        <el-form-item label="口味"><el-rate v-model="editForm.rating.taste" :max="5" allow-half /></el-form-item>
        <el-form-item label="环境"><el-rate v-model="editForm.rating.environment" :max="5" allow-half /></el-form-item>
        <el-form-item label="服务"><el-rate v-model="editForm.rating.service" :max="5" allow-half /></el-form-item>
        <el-form-item label="性价比"><el-rate v-model="editForm.rating.value" :max="5" allow-half /></el-form-item>
        <el-form-item label="内容"><el-input v-model="editForm.content" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialog = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { reviewApi } from '@/api'
import ReviewCard from '@/components/common/ReviewCard.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const reviews = ref([])
const editDialog = ref(false)
const editForm = ref({ rating: { taste: 0, environment: 0, service: 0, value: 0 }, content: '' })
const editingId = ref(null)

function loadReviews() {
  reviews.value = reviewApi.getByUser(userStore.userId)
}

function handleEdit(review) {
  editingId.value = review.id
  editForm.value = {
    rating: { ...review.rating },
    content: review.content
  }
  editDialog.value = true
}

function saveEdit() {
  const r = editForm.value.rating
  const overall = Number(((r.taste + r.environment + r.service + r.value) / 4).toFixed(1))
  reviewApi.update(editingId.value, { rating: r, overallScore: overall, content: editForm.value.content })
  ElMessage.success('评价已更新')
  editDialog.value = false
  loadReviews()
}

function handleDelete(review) {
  ElMessageBox.confirm('确定删除这条评价吗？', '提示', { type: 'warning' }).then(() => {
    reviewApi.delete(review.id)
    ElMessage.success('评价已删除')
    loadReviews()
  }).catch(() => {})
}

onMounted(loadReviews)
</script>

<style scoped>
.my-reviews :deep(.review-card) { margin-bottom: 16px; }
</style>
