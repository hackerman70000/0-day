'use client'

import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import QuestionCard from '@/components/QuestionCard'
import ProgressHeader from '@/components/ProgressHeader'
import FilterPanel from '@/components/FilterPanel'
import FilterChips from '@/components/FilterChips'
import UndoToast from '@/components/UndoToast'
import SearchInput from '@/components/SearchInput'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { Question, Instructor, Category, Tag, HistoryEntry } from '@/types'

interface DifficultyRecord {
  [questionId: string]: {
    correct: number
    incorrect: number
    lastSeen: number
  }
}

interface Props {
  initialQuestions: Question[]
  instructors: Instructor[]
  categories: Category[]
  tags: Tag[]
}

type ViewMode = 'to-learn' | 'learned'

interface SimplifiedSession {
  selectedInstructors: string[]
  selectedCategories: string[]
  selectedTags: string[]
  viewMode: ViewMode
  currentIndex: number
}

const defaultSession: SimplifiedSession = {
  selectedInstructors: [],
  selectedCategories: [],
  selectedTags: [],
  viewMode: 'to-learn',
  currentIndex: 0,
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function getDifficultyScore(record: DifficultyRecord[string] | undefined): number {
  if (!record) return 0.5
  const total = record.correct + record.incorrect
  if (total === 0) return 0.5
  const errorRate = record.incorrect / total
  const recency = Date.now() - record.lastSeen
  const recencyBonus = Math.min(recency / (1000 * 60 * 60 * 24 * 7), 1) * 0.3
  return errorRate + recencyBonus
}

function sortByDifficulty(questions: Question[], difficulty: DifficultyRecord): Question[] {
  return [...questions].sort((a, b) => {
    const scoreA = getDifficultyScore(difficulty[a.id])
    const scoreB = getDifficultyScore(difficulty[b.id])
    return scoreB - scoreA
  })
}

export default function FlashcardApp({ initialQuestions, instructors, categories, tags }: Props) {
  const [session, setSession] = useLocalStorage<SimplifiedSession>('0day-session-v3', defaultSession)
  const [learnedIds, setLearnedIds] = useLocalStorage<string[]>('0day-learned', [])
  const [difficulty, setDifficulty] = useLocalStorage<DifficultyRecord>('0day-difficulty', {})

  const [items, setItems] = useState<Question[]>([])
  const [key, setKey] = useState(0)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [showUndo, setShowUndo] = useState(false)
  const [undoMessage, setUndoMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const { selectedInstructors, selectedCategories, selectedTags, viewMode, currentIndex } = session

  const learnedSetRef = useRef(new Set(learnedIds))
  learnedSetRef.current = new Set(learnedIds)

  const isLearned = useCallback((item: Question) => learnedSetRef.current.has(item.id), [])

  const updateSession = useCallback((updates: Partial<SimplifiedSession>) => {
    setSession((prev: SimplifiedSession) => ({ ...prev, ...updates }))
  }, [setSession])

  const setSelectedInstructors = useCallback((ids: string[]) => updateSession({ selectedInstructors: ids }), [updateSession])
  const setSelectedCategories = useCallback((ids: string[]) => updateSession({ selectedCategories: ids }), [updateSession])
  const setSelectedTags = useCallback((ids: string[]) => updateSession({ selectedTags: ids }), [updateSession])
  const setViewMode = useCallback((mode: ViewMode) => updateSession({ viewMode: mode }), [updateSession])
  const setCurrentIndex = useCallback((index: number | ((prev: number) => number)) => {
    setSession((prev: SimplifiedSession) => ({
      ...prev,
      currentIndex: typeof index === 'function' ? index(prev.currentIndex) : index
    }))
  }, [setSession])

  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds])

  const filterItems = useCallback((
    questions: Question[],
    learnedSet: Set<string>,
    instructorIds: string[],
    categoryIds: string[],
    tagIds: string[],
    mode: ViewMode,
    search: string = ''
  ) => {
    let filtered = [...questions]

    if (search.trim()) {
      const searchLower = search.toLowerCase().trim()
      filtered = filtered.filter(q =>
        q.question.toLowerCase().includes(searchLower) ||
        q.answer?.toLowerCase().includes(searchLower) ||
        q.aiAnswer?.toLowerCase().includes(searchLower) ||
        q.tags.some(t => t.name.toLowerCase().includes(searchLower)) ||
        q.category.name.toLowerCase().includes(searchLower)
      )
    }

    if (instructorIds.length > 0) {
      filtered = filtered.filter(q =>
        q.instructors.some(i => instructorIds.includes(i.id))
      )
    }

    if (categoryIds.length > 0) {
      filtered = filtered.filter(q => categoryIds.includes(q.category.id))
    }

    if (tagIds.length > 0) {
      filtered = filtered.filter(q =>
        q.tags.some(t => tagIds.includes(t.id))
      )
    }

    if (mode === 'to-learn') {
      filtered = filtered.filter(q => !learnedSet.has(q.id))
    } else {
      filtered = filtered.filter(q => learnedSet.has(q.id))
    }

    return filtered
  }, [])

  const categoryOptions = useMemo(() =>
    categories.map(c => ({ id: c.id, label: c.name })),
    [categories]
  )

  const questionsInSelectedCategories = useMemo(() => {
    if (selectedCategories.length === 0) return initialQuestions
    return initialQuestions.filter(q => selectedCategories.includes(q.category.id))
  }, [initialQuestions, selectedCategories])

  const instructorOptions = useMemo(() => {
    const relevantInstructorIds = new Set<string>()
    for (const q of questionsInSelectedCategories) {
      for (const i of q.instructors) {
        relevantInstructorIds.add(i.id)
      }
    }
    return instructors
      .filter(i => relevantInstructorIds.has(i.id))
      .map(i => ({ id: i.id, label: `${i.lastName} ${i.firstName}` }))
  }, [instructors, questionsInSelectedCategories])

  const tagOptions = useMemo(() => {
    const relevantTagIds = new Set<string>()
    for (const q of questionsInSelectedCategories) {
      for (const t of q.tags) {
        relevantTagIds.add(t.id)
      }
    }
    return tags
      .filter(t => relevantTagIds.has(t.id))
      .map(t => ({ id: t.id, label: t.name }))
  }, [tags, questionsInSelectedCategories])

  useEffect(() => {
    const validInstructorIds = new Set(instructorOptions.map(i => i.id))
    const validTagIds = new Set(tagOptions.map(t => t.id))

    const filteredInstructors = selectedInstructors.filter(id => validInstructorIds.has(id))
    const filteredTags = selectedTags.filter(id => validTagIds.has(id))

    if (filteredInstructors.length !== selectedInstructors.length ||
        filteredTags.length !== selectedTags.length) {
      updateSession({
        selectedInstructors: filteredInstructors,
        selectedTags: filteredTags,
      })
    }
  }, [instructorOptions, tagOptions])

  const counts = useMemo(() => {
    let filtered = [...initialQuestions]

    if (searchQuery.trim()) {
      const searchLower = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(q =>
        q.question.toLowerCase().includes(searchLower) ||
        q.answer?.toLowerCase().includes(searchLower) ||
        q.aiAnswer?.toLowerCase().includes(searchLower) ||
        q.tags.some(t => t.name.toLowerCase().includes(searchLower)) ||
        q.category.name.toLowerCase().includes(searchLower)
      )
    }

    if (selectedInstructors.length > 0) {
      filtered = filtered.filter(q =>
        q.instructors.some(i => selectedInstructors.includes(i.id))
      )
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(q => selectedCategories.includes(q.category.id))
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter(q =>
        q.tags.some(t => selectedTags.includes(t.id))
      )
    }

    const learnedCount = filtered.filter(q => learnedSet.has(q.id)).length
    const toLearnCount = filtered.filter(q => !learnedSet.has(q.id)).length

    return {
      total: filtered.length,
      learned: learnedCount,
      toLearn: toLearnCount,
    }
  }, [initialQuestions, learnedSet, selectedInstructors, selectedCategories, selectedTags, searchQuery])

  const prevFiltersRef = useRef<string>('')

  useEffect(() => {
    if (initialQuestions.length === 0) return

    const filtersKey = JSON.stringify([selectedInstructors, selectedCategories, selectedTags, viewMode, searchQuery])
    const filtersChanged = prevFiltersRef.current !== filtersKey
    prevFiltersRef.current = filtersKey

    const filteredItems = filterItems(initialQuestions, learnedSet, selectedInstructors, selectedCategories, selectedTags, viewMode, searchQuery)
    const sortedItems = sortByDifficulty(filteredItems, difficulty)

    setItems(sortedItems)

    if (filtersChanged) {
      setSession(prev => ({
        ...prev,
        currentIndex: 0,
      }))
      setKey(k => k + 1)
    }
  }, [initialQuestions, selectedInstructors, selectedCategories, selectedTags, viewMode, learnedSet, searchQuery, difficulty])

  const removeCurrentItemAndAdvance = useCallback(() => {
    setItems(prevItems => {
      const newItems = [...prevItems]
      newItems.splice(currentIndex, 1)
      return newItems
    })

    setCurrentIndex(prevIndex => {
      if (prevIndex >= items.length - 1) {
        return Math.max(0, items.length - 2)
      }
      return prevIndex
    })
    setKey(k => k + 1)
  }, [currentIndex, items.length, setCurrentIndex])

  const advanceToNext = useCallback(() => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(i => i + 1)
      setKey(k => k + 1)
    }
  }, [currentIndex, items.length, setCurrentIndex])

  const markAsLearned = useCallback(() => {
    if (items.length === 0) return
    const item = items[currentIndex]

    setHistory(prev => [...prev, {
      action: 'learned',
      itemId: item.id,
      previousIndex: currentIndex,
      previousLearnedIds: [...learnedIds],
      previousItems: [...items],
    }])

    setDifficulty(prev => ({
      ...prev,
      [item.id]: {
        correct: (prev[item.id]?.correct || 0) + 1,
        incorrect: prev[item.id]?.incorrect || 0,
        lastSeen: Date.now(),
      }
    }))

    if (viewMode === 'to-learn') {
      setLearnedIds([...learnedIds, item.id])
      setUndoMessage('Oznaczono jako nauczone')
      removeCurrentItemAndAdvance()
    } else {
      setUndoMessage('Nadal pamiętam')
      advanceToNext()
    }
    setShowUndo(true)
  }, [items, currentIndex, learnedIds, setLearnedIds, setDifficulty, viewMode, removeCurrentItemAndAdvance, advanceToNext])

  const markAsNotLearned = useCallback(() => {
    if (items.length === 0) return
    const item = items[currentIndex]

    setHistory(prev => [...prev, {
      action: 'not-learned',
      itemId: item.id,
      previousIndex: currentIndex,
      previousLearnedIds: [...learnedIds],
      previousItems: [...items],
    }])

    setDifficulty(prev => ({
      ...prev,
      [item.id]: {
        correct: prev[item.id]?.correct || 0,
        incorrect: (prev[item.id]?.incorrect || 0) + 1,
        lastSeen: Date.now(),
      }
    }))

    if (viewMode === 'learned') {
      setLearnedIds(learnedIds.filter(i => i !== item.id))
      setUndoMessage('Przeniesiono do przerobienia')
      removeCurrentItemAndAdvance()
    } else {
      setUndoMessage('Do powtórki')
      advanceToNext()
    }
    setShowUndo(true)
  }, [items, currentIndex, learnedIds, setLearnedIds, setDifficulty, viewMode, removeCurrentItemAndAdvance, advanceToNext])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (items.length === 0) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      markAsNotLearned()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      markAsLearned()
    }
  }, [items.length, markAsNotLearned, markAsLearned])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const undo = useCallback(() => {
    if (history.length === 0) return

    const lastAction = history[history.length - 1]
    setLearnedIds(lastAction.previousLearnedIds)
    setItems(lastAction.previousItems)
    setCurrentIndex(lastAction.previousIndex)
    setKey(k => k + 1)
    setHistory(prev => prev.slice(0, -1))
    setShowUndo(false)
  }, [history, setLearnedIds, setCurrentIndex])

  const shuffle = useCallback(() => {
    const shuffled = shuffleArray(items)
    setItems(shuffled)
    setCurrentIndex(0)
    setKey(k => k + 1)
  }, [items, setCurrentIndex])

  const resetProgress = useCallback(() => {
    if (confirm('Czy na pewno chcesz wyczyścić cały postęp?')) {
      setLearnedIds([])
      setDifficulty({})
      setHistory([])
      const emptySet = new Set<string>()
      const newItems = filterItems(initialQuestions, emptySet, selectedInstructors, selectedCategories, selectedTags, viewMode, searchQuery)
      setItems(newItems)
      updateSession({ currentIndex: 0, viewMode: 'to-learn' })
      setKey(k => k + 1)
    }
  }, [setLearnedIds, setDifficulty, filterItems, initialQuestions, selectedInstructors, selectedCategories, selectedTags, viewMode, searchQuery, updateSession])

  const clearFilters = useCallback(() => {
    updateSession({
      selectedInstructors: [],
      selectedCategories: [],
      selectedTags: [],
    })
  }, [updateSession])

  const removeInstructor = useCallback((id: string) => {
    setSelectedInstructors(selectedInstructors.filter(i => i !== id))
  }, [selectedInstructors, setSelectedInstructors])

  const removeCategory = useCallback((id: string) => {
    setSelectedCategories(selectedCategories.filter(c => c !== id))
  }, [selectedCategories, setSelectedCategories])

  const removeTag = useCallback((id: string) => {
    setSelectedTags(selectedTags.filter(t => t !== id))
  }, [selectedTags, setSelectedTags])

  const currentItem = items[currentIndex]

  return (
    <main className="h-full p-2 md:p-4 flex flex-col overflow-hidden">
      <div className="max-w-2xl mx-auto w-full flex flex-col h-full gap-2">
        <ProgressHeader
          current={items.length > 0 ? currentIndex + 1 : 0}
          total={items.length}
          learned={counts.learned}
          totalQuestions={counts.total}
          onShuffle={shuffle}
          onReset={resetProgress}
        />

        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <div className="flex bg-[var(--control-bg)] rounded-lg p-1">
          <button
            onClick={() => setViewMode('to-learn')}
            className={`flex-1 py-2 px-4 rounded-md text-subhead font-medium transition-all ${
              viewMode === 'to-learn'
                ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                : 'text-[var(--foreground-secondary)]'
            }`}
          >
            Do przerobienia ({counts.toLearn})
          </button>
          <button
            onClick={() => setViewMode('learned')}
            className={`flex-1 py-2 px-4 rounded-md text-subhead font-medium transition-all ${
              viewMode === 'learned'
                ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                : 'text-[var(--foreground-secondary)]'
            }`}
          >
            Nauczone ({counts.learned})
          </button>
        </div>

        <FilterPanel
          instructorOptions={instructorOptions}
          categoryOptions={categoryOptions}
          tagOptions={tagOptions}
          selectedInstructors={selectedInstructors}
          selectedCategories={selectedCategories}
          selectedTags={selectedTags}
          onInstructorsChange={setSelectedInstructors}
          onCategoriesChange={setSelectedCategories}
          onTagsChange={setSelectedTags}
        />

        <FilterChips
          instructorOptions={instructorOptions}
          categoryOptions={categoryOptions}
          tagOptions={tagOptions}
          selectedInstructors={selectedInstructors}
          selectedCategories={selectedCategories}
          selectedTags={selectedTags}
          onRemoveInstructor={removeInstructor}
          onRemoveCategory={removeCategory}
          onRemoveTag={removeTag}
          onClearAll={clearFilters}
        />

        <div className="flex-1 min-h-0 relative">
          <AnimatePresence mode="wait">
            {currentItem ? (
              <motion.div
                key={key}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15, ease: [0.32, 0.72, 0, 1] }}
                className="h-full"
              >
                <QuestionCard
                  item={currentItem}
                  onSwipeLeft={markAsNotLearned}
                  onSwipeRight={markAsLearned}
                  isLearned={isLearned(currentItem)}
                />
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex items-center justify-center card-apple px-8"
              >
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${
                    viewMode === 'to-learn' && counts.toLearn === 0
                      ? 'bg-[var(--success)]/10'
                      : 'bg-[var(--accent)]/10'
                  }`}>
                    {viewMode === 'to-learn' && counts.toLearn === 0 ? (
                      <svg className="w-6 h-6 text-[var(--success)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    )}
                  </div>
                  <p className="text-headline text-[var(--foreground)] mb-1">
                    {viewMode === 'to-learn'
                      ? (counts.toLearn === 0 ? 'Wszystko nauczone!' : 'Brak pytań')
                      : (counts.learned === 0 ? 'Brak nauczonych' : 'Brak pytań')
                    }
                  </p>
                  <p className="text-caption text-[var(--foreground-secondary)]">
                    {viewMode === 'to-learn'
                      ? (counts.toLearn === 0 ? 'Świetna robota!' : 'Zmień filtry')
                      : (counts.learned === 0 ? 'Ucz się, aby dodać pytania tutaj' : 'Zmień filtry')
                    }
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <UndoToast
        message={undoMessage}
        isVisible={showUndo}
        onUndo={undo}
        onDismiss={() => setShowUndo(false)}
      />
    </main>
  )
}
