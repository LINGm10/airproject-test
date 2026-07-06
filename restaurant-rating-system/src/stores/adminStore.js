import { defineStore } from 'pinia'
import { ref } from 'vue'
import { adminApi } from '@/api'

export const useAdminStore = defineStore('admin', () => {
  const stats = ref({ totalUsers: 0, totalReviews: 0, avgScore: 0, pendingReviews: 0, totalRestaurants: 0 })

  async function fetchStats() {
    const result = await adminApi.getStats()
    stats.value = result.stats
    return result.stats
  }

  async function getScoreDistribution() {
    const result = await adminApi.getScoreDistribution()
    return result.distribution
  }

  async function getReviewTrend() {
    const result = await adminApi.getReviewTrend()
    return result.trend
  }

  return { stats, fetchStats, getScoreDistribution, getReviewTrend }
})
