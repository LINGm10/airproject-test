import { useUserStore } from '@/stores/userStore'

export function usePermission() {
  const userStore = useUserStore()

  function canReview() {
    return !!userStore.user && userStore.user.role === 'user'
  }

  function canManage() {
    return userStore.user?.role === 'admin'
  }

  function canEditReview(reviewUserId) {
    return userStore.user?.id === reviewUserId || userStore.user?.role === 'admin'
  }

  function canDeleteReview(reviewUserId) {
    return userStore.user?.id === reviewUserId || userStore.user?.role === 'admin'
  }

  return { canReview, canManage, canEditReview, canDeleteReview }
}
