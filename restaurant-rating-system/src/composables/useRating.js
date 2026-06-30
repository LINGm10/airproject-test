import { computed } from 'vue'
import { calculateOverall } from '@/utils/rating'

export function useRating(rating) {
  const overall = computed(() => calculateOverall(rating.value || rating))

  const taste = computed(() => rating.value?.taste || rating?.taste || 0)
  const environment = computed(() => rating.value?.environment || rating?.environment || 0)
  const service = computed(() => rating.value?.service || rating?.service || 0)
  const value = computed(() => rating.value?.value || rating?.value || 0)

  return { overall, taste, environment, service, value }
}
