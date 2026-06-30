<template>
  <div class="review-card">
    <div class="review-header">
      <div class="review-user">
        <el-avatar :size="36" :icon="UserFilled" />
        <div class="review-user-info">
          <span class="review-username">{{ review.username }}</span>
          <span class="review-time">{{ timeAgo(review.createdAt) }}</span>
        </div>
      </div>
      <div class="review-score">
        <StarRating :score="review.overallScore" />
      </div>
    </div>
    <div class="review-dimensions">
      <span v-for="item in dimensions" :key="item.key" class="dimension-tag">
        {{ item.label }} {{ item.score.toFixed(1) }}
      </span>
    </div>
    <p class="review-content">{{ review.content }}</p>
    <div v-if="review.tags" class="review-tags">
      <el-tag v-for="tag in review.tags.recommended" :key="tag" type="success" size="small">{{ tag }}</el-tag>
      <el-tag v-for="tag in review.tags.avoid" :key="tag" type="danger" size="small">{{ tag }}</el-tag>
    </div>
    <div v-if="review.images && review.images.length" class="review-images">
      <el-image v-for="(img, idx) in review.images" :key="idx" :src="img" :preview-src-list="review.images" style="width:80px;height:80px;border-radius:4px;" />
    </div>
    <div class="review-footer">
      <span class="review-meal" v-if="review.mealDate">用餐日期: {{ review.mealDate }}</span>
      <span class="review-likes" :class="{ liked: isLiked }" @click="handleLike">
        <el-icon><Star /></el-icon>{{ review.likes }}
      </span>
      <span v-if="showActions" class="review-actions">
        <el-button v-if="canEdit" size="small" text @click="$emit('edit', review)">编辑</el-button>
        <el-button v-if="canDelete" size="small" text type="danger" @click="$emit('delete', review)">删除</el-button>
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { UserFilled, Star } from '@element-plus/icons-vue'
import { timeAgo } from '@/utils/date'
import { useUserStore } from '@/stores/userStore'
import StarRating from './StarRating.vue'

const props = defineProps({
  review: { type: Object, required: true },
  showActions: { type: Boolean, default: false }
})

const emit = defineEmits(['like', 'edit', 'delete'])

const userStore = useUserStore()

const dimensions = computed(() => [
  { key: 'taste', label: '口味', score: props.review.rating.taste },
  { key: 'environment', label: '环境', score: props.review.rating.environment },
  { key: 'service', label: '服务', score: props.review.rating.service },
  { key: 'value', label: '性价比', score: props.review.rating.value }
])

const isLiked = computed(() => props.review.likedBy?.includes(userStore.userId))

const canEdit = computed(() => userStore.userId === props.review.userId)
const canDelete = computed(() => userStore.userId === props.review.userId || userStore.isAdmin)

function handleLike() {
  emit('like', props.review)
}
</script>

<style scoped>
.review-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid var(--border-color);
}
.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}
.review-user {
  display: flex;
  align-items: center;
  gap: 10px;
}
.review-user-info {
  display: flex;
  flex-direction: column;
}
.review-username {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.review-time {
  font-size: 12px;
  color: var(--text-muted);
}
.review-dimensions {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.dimension-tag {
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--bg-color);
  padding: 2px 8px;
  border-radius: 4px;
}
.review-content {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.6;
  margin-bottom: 8px;
}
.review-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.review-images {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.review-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: var(--text-muted);
}
.review-meal { margin-right: auto; }
.review-likes {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: color 0.2s;
}
.review-likes:hover { color: var(--danger-color); }
.review-likes.liked { color: var(--danger-color); }
.review-actions { margin-left: auto; }
</style>
