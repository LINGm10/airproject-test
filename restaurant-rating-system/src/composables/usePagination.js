import { ref, computed } from 'vue'

export function usePagination(fetchFn, defaultPageSize = 10) {
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)
  const loading = ref(false)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  async function loadData(params = {}) {
    loading.value = true
    try {
      const result = await fetchFn({ page: page.value, pageSize: pageSize.value, ...params })
      total.value = result.total
      return result
    } finally {
      loading.value = false
    }
  }

  function handlePageChange(newPage) {
    page.value = newPage
    loadData()
  }

  function handleSizeChange(newSize) {
    pageSize.value = newSize
    page.value = 1
    loadData()
  }

  function reset() {
    page.value = 1
    total.value = 0
  }

  return { page, pageSize, total, totalPages, loading, loadData, handlePageChange, handleSizeChange, reset }
}
