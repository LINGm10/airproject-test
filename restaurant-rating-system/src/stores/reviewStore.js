import { defineStore } from 'pinia'
import { ref } from 'vue'
import { reviewApi } from '@/api'

export const useReviewStore = defineStore('review', () => {
  const reviews = ref([])

  function fetchByRestaurant(restaurantId) {
    reviews.value = reviewApi.getByRestaurant(restaurantId)
  }

  function fetchByUser(userId) {
    reviews.value = reviewApi.getByUser(userId)
  }

  function create(data) {
    return reviewApi.create(data)
  }

  function update(id, data) {
    return reviewApi.update(id, data)
  }

  function remove(id) {
    return reviewApi.delete(id)
  }

  function toggleLike(reviewId, userId) {
    return reviewApi.toggleLike(reviewId, userId)
  }

  return { reviews, fetchByRestaurant, fetchByUser, create, update, remove, toggleLike }
})
