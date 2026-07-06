import { defineStore } from 'pinia'
import { ref } from 'vue'
import { reviewApi } from '@/api'

export const useReviewStore = defineStore('review', () => {
  const reviews = ref([])
  const loading = ref(false)

  async function fetchByRestaurant(restaurantId) {
    loading.value = true
    try {
      const result = await reviewApi.getByRestaurant(restaurantId)
      reviews.value = result.reviews || []
      return result.reviews || []
    } finally {
      loading.value = false
    }
  }

  async function fetchByUser() {
    loading.value = true
    try {
      const result = await reviewApi.getByUser()
      reviews.value = result.reviews || []
      return result.reviews || []
    } finally {
      loading.value = false
    }
  }

  async function create(data) {
    return await reviewApi.create(data)
  }

  async function update(id, data) {
    return await reviewApi.update(id, data)
  }

  async function remove(id) {
    return await reviewApi.delete(id)
  }

  async function toggleLike(id) {
    return await reviewApi.toggleLike(id)
  }

  return { reviews, loading, fetchByRestaurant, fetchByUser, create, update, remove, toggleLike }
})
