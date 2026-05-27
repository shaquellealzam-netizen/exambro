export function capScore(score: number) {
  return Math.min(score, 100)
}

export function buildEssayReviewState() {
  return 'manual_review'
}

export function resultVisibilityPolicy() {
  return 'immediate'
}
