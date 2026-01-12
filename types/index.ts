export interface Instructor {
  id: string
  title: string
  firstName: string
  lastName: string
}

export interface Category {
  id: string
  name: string
  slug: string
}

export interface Tag {
  id: string
  name: string
}

export interface Question {
  id: string
  question: string
  answer: string | null
  aiAnswer: string | null
  source: string
  category: Category
  instructors: Instructor[]
  tags: Tag[]
}

export interface SessionState {
  selectedInstructors: string[]
  selectedCategories: string[]
  selectedTags: string[]
  selectedStack: Stack
  currentIndex: number
  itemOrder: string[]
}

export type Stack = 'all' | 'to-learn' | 'learned'

export interface HistoryEntry {
  action: 'learned' | 'not-learned'
  itemId: string
  previousIndex: number
  previousLearnedIds: string[]
  previousItems: Question[]
}

export const SWIPE_CONFIG = {
  THRESHOLD: 80,
  EXIT_DISTANCE: 350,
  DRAG_RANGE: [-200, 200] as [number, number],
  ROTATION_RANGE: [-12, 12] as [number, number],
  SCALE_RANGE: [0.97, 1, 0.97] as [number, number, number],
  OVERLAY_RANGE: 120,
}
