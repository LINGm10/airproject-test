<template>
  <div class="star-rating" :class="size">
    <el-rate v-model="displayScore" :max="5" :disabled="disabled" allow-half show-score :score-template="scoreTemplate" />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: { type: Number, default: 0 },
  disabled: { type: Boolean, default: true },
  size: { type: String, default: 'default' }
})

const emit = defineEmits(['update:score'])

const displayScore = computed({
  get: () => props.score,
  set: (val) => emit('update:score', val)
})

const scoreTemplate = computed(() => props.score ? props.score.toFixed(1) + '分' : '')
</script>

<style scoped>
.star-rating :deep(.el-rate) {
  display: inline-flex;
  align-items: center;
}
.star-rating :deep(.el-rate__icon) {
  margin-right: 2px;
}
.star-rating :deep(.el-rate__text) {
  font-size: 13px;
  color: var(--text-secondary);
  margin-left: 6px;
}
.small :deep(.el-rate__icon) { font-size: 16px; }
.large :deep(.el-rate__icon) { font-size: 24px; }
</style>
