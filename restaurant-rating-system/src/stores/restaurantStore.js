import { defineStore } from 'pinia'
import { ref } from 'vue'
import { restaurantApi } from '@/api'

export const useRestaurantStore = defineStore('restaurant', () => {
  const list = ref([])
  const total = ref(0)
  const currentRestaurant = ref(null)
  const loading = ref(false)

  async function fetchList(params) {
    loading.value = true
    try {
      const result = await restaurantApi.getList(params)
      list.value = result.data
      total.value = result.total
      return result
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id) {
    loading.value = true
    try {
      const result = await restaurantApi.getById(id)
      currentRestaurant.value = result.restaurant
      return result.restaurant
    } finally {
      loading.value = false
    }
  }

  return { list, total, currentRestaurant, loading, fetchList, fetchById }
})
