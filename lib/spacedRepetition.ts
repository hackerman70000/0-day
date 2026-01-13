export type AnswerQuality = 0 | 1 | 2 | 3

export const QUALITY_LABELS: Record<AnswerQuality, string> = {
  0: 'Nie pamiętam',
  1: 'Trudne',
  2: 'Dobrze',
  3: 'Łatwe',
}

export interface CardReview {
  easeFactor: number
  interval: number
  repetitions: number
  nextReview: number
  lastQuality: AnswerQuality | null
}

export const DEFAULT_REVIEW: CardReview = {
  easeFactor: 2.5,
  interval: 0,
  repetitions: 0,
  nextReview: 0,
  lastQuality: null,
}

const DAY_MS = 24 * 60 * 60 * 1000

export function calculateNextReview(review: CardReview, quality: AnswerQuality): CardReview {
  const { easeFactor, interval, repetitions } = review

  if (quality < 2) {
    return {
      easeFactor,
      interval: 0,
      repetitions: 0,
      nextReview: Date.now() + DAY_MS,
      lastQuality: quality,
    }
  }

  let newInterval: number
  if (repetitions === 0) {
    newInterval = 1
  } else if (repetitions === 1) {
    newInterval = 6
  } else {
    newInterval = Math.round(interval * easeFactor)
  }

  const qualityFactor = quality === 3 ? 0.15 : quality === 2 ? 0 : -0.15
  const newEF = Math.max(1.3, easeFactor + qualityFactor)

  return {
    easeFactor: newEF,
    interval: newInterval,
    repetitions: repetitions + 1,
    nextReview: Date.now() + newInterval * DAY_MS,
    lastQuality: quality,
  }
}

export function isDue(review: CardReview): boolean {
  return Date.now() >= review.nextReview
}

export function getDueScore(review: CardReview): number {
  if (review.repetitions === 0) return 1000

  const overdue = Date.now() - review.nextReview
  const overdueRatio = overdue / (review.interval * DAY_MS || DAY_MS)

  return Math.max(0, overdueRatio)
}

export function sortByDueDate<T extends { id: string }>(
  items: T[],
  reviews: Record<string, CardReview>
): T[] {
  return [...items].sort((a, b) => {
    const reviewA = reviews[a.id] || DEFAULT_REVIEW
    const reviewB = reviews[b.id] || DEFAULT_REVIEW
    return getDueScore(reviewB) - getDueScore(reviewA)
  })
}
