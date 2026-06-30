import { defineStore } from 'pinia'
import { ref } from 'vue'
import { adminApi } from '@/api'

export const useAdminStore = defineStore('admin', () => {
  const stats = ref({ totalUsers: 0, totalReviews: 0, avgScore: 0, pendingReviews: 0, totalRestaurants: 0 })

  function fetchStats() {
    stats.value = adminApi.getStats()
  }

  function getScoreDistribution() {
    return adminApi.getScoreDistribution()
  }

  function getReviewTrend() {
    return adminApi.getReviewTrend()
  }

  return { stats, fetchStats, getScoreDistribution, getReviewTrend }
})
