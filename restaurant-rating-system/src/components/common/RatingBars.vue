<template>
  <div class="rating-bars">
    <div class="rating-item" v-for="item in dimensions" :key="item.key">
      <span class="rating-label">{{ item.label }}</span>
      <el-progress :percentage="item.score * 20" :color="item.color" :stroke-width="12" />
      <span class="rating-score">{{ item.score.toFixed(1) }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rating: { type: Object, required: true }
})

const dimensions = computed(() => [
  { key: 'taste', label: '口味', score: props.rating.taste || 0, color: '#409EFF' },
  { key: 'environment', label: '环境', score: props.rating.environment || 0, color: '#67C23A' },
  { key: 'service', label: '服务', score: props.rating.service || 0, color: '#E6A23C' },
  { key: 'value', label: '性价比', score: props.rating.value || 0, color: '#F56C6C' }
])
</script>

<style scoped>
.rating-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.rating-item {
  display: flex;
  align-items: center;
  gap: 12px;
}
.rating-label {
  width: 60px;
  font-size: 14px;
  color: var(--text-secondary);
  flex-shrink: 0;
}
.rating-item :deep(.el-progress) {
  flex: 1;
}
.rating-score {
  width: 36px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  flex-shrink: 0;
}
</style>
