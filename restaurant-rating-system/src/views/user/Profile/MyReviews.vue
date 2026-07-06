<template>
  <div class="my-reviews">
    <h2 class="section-title">我的评价</h2>
    <div v-if="reviews.length">
      <ReviewCard v-for="r in reviews" :key="r.id" :review="r" :show-actions="true" @edit="handleEdit" @delete="handleDelete" />
    </div>
    <el-empty v-else description="暂无评价" />
    <el-dialog v-model="editDialog" title="编辑评价" width="500px">
      <el-form :model="editForm" size="small" label-width="60px">
        <el-form-item label="口味"><el-rate v-model="editForm.tasteScore" :max="5" allow-half /></el-form-item>
        <el-form-item label="环境"><el-rate v-model="editForm.environmentScore" :max="5" allow-half /></el-form-item>
        <el-form-item label="服务"><el-rate v-model="editForm.serviceScore" :max="5" allow-half /></el-form-item>
        <el-form-item label="性价比"><el-rate v-model="editForm.valueScore" :max="5" allow-half /></el-form-item>
        <el-form-item label="内容"><el-input v-model="editForm.content" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialog = false">取消</el-button>
        <el-button type="primary" @click="saveEdit" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { reviewApi } from '@/api'
import ReviewCard from '@/components/common/ReviewCard.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const reviews = ref([])
const editDialog = ref(false)
const saving = ref(false)
const editForm = ref({ tasteScore: 0, environmentScore: 0, serviceScore: 0, valueScore: 0, content: '' })
const editingId = ref(null)

async function loadReviews() {
  try {
    const result = await reviewApi.getByUser()
    reviews.value = result.reviews || []
  } catch (error) {
    ElMessage.error('加载评价失败')
  }
}

function handleEdit(review) {
  editingId.value = review.id
  editForm.value = {
    tasteScore: review.tasteScore || 0,
    environmentScore: review.environmentScore || 0,
    serviceScore: review.serviceScore || 0,
    valueScore: review.valueScore || 0,
    content: review.content || ''
  }
  editDialog.value = true
}

async function saveEdit() {
  saving.value = true
  try {
    await reviewApi.update(editingId.value, {
      taste: editForm.value.tasteScore,
      environment: editForm.value.environmentScore,
      service: editForm.value.serviceScore,
      value: editForm.value.valueScore,
      content: editForm.value.content
    })
    ElMessage.success('评价已更新')
    editDialog.value = false
    await loadReviews()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '更新失败')
  } finally {
    saving.value = false
  }
}

async function handleDelete(review) {
  try {
    await ElMessageBox.confirm('确定删除这条评价吗？', '提示', { type: 'warning' })
    await reviewApi.delete(review.id)
    ElMessage.success('评价已删除')
    await loadReviews()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.error || '删除失败')
    }
  }
}

onMounted(loadReviews)
</script>

<style scoped>
.my-reviews :deep(.review-card) { margin-bottom: 16px; }
</style>
