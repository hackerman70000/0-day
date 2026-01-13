import type { Question } from '@/types'

export interface FilterOptions {
  search?: string
  instructorIds?: string[]
  categoryIds?: string[]
  tagIds?: string[]
}

export function applyFilters(questions: Question[], options: FilterOptions): Question[] {
  let filtered = questions

  if (options.search?.trim()) {
    const searchLower = options.search.toLowerCase().trim()
    filtered = filtered.filter(q =>
      q.question.toLowerCase().includes(searchLower) ||
      q.answer?.toLowerCase().includes(searchLower) ||
      q.aiAnswer?.toLowerCase().includes(searchLower) ||
      q.tags.some(t => t.name.toLowerCase().includes(searchLower)) ||
      q.category.name.toLowerCase().includes(searchLower)
    )
  }

  if (options.instructorIds?.length) {
    filtered = filtered.filter(q =>
      q.instructors.some(i => options.instructorIds!.includes(i.id))
    )
  }

  if (options.categoryIds?.length) {
    filtered = filtered.filter(q => options.categoryIds!.includes(q.category.id))
  }

  if (options.tagIds?.length) {
    filtered = filtered.filter(q =>
      q.tags.some(t => options.tagIds!.includes(t.id))
    )
  }

  return filtered
}

export type ViewMode = 'to-learn' | 'learned' | 'bookmarked'

export function filterByViewMode(
  questions: Question[],
  learnedSet: Set<string>,
  bookmarkedSet: Set<string>,
  mode: ViewMode
): Question[] {
  switch (mode) {
    case 'to-learn':
      return questions.filter(q => !learnedSet.has(q.id))
    case 'learned':
      return questions.filter(q => learnedSet.has(q.id))
    case 'bookmarked':
      return questions.filter(q => bookmarkedSet.has(q.id))
  }
}

export function filterByBookmarked(
  questions: Question[],
  bookmarkedSet: Set<string>,
  onlyBookmarked: boolean
): Question[] {
  if (!onlyBookmarked) return questions
  return questions.filter(q => bookmarkedSet.has(q.id))
}
