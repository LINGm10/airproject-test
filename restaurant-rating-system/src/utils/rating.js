export function calculateOverall(rating) {
  return Number(((rating.taste + rating.environment + rating.service + rating.value) / 4).toFixed(1))
}

export function scoreToStars(score) {
  if (score <= 1) return 1
  if (score <= 2) return 2
  if (score <= 3) return 3
  if (score <= 4) return 4
  return 5
}

export function canUserReview(userId, restaurantId, existingReviews) {
  return !existingReviews.some(r => r.userId === userId && r.restaurantId === restaurantId)
}

export function formatScore(score) {
  return Number(score).toFixed(1)
}
