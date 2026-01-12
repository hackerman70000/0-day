'use client'

import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import QuestionCard from '@/components/QuestionCard'
import ProgressHeader from '@/components/ProgressHeader'
import FilterPanel from '@/components/FilterPanel'
import FilterChips from '@/components/FilterChips'
import UndoToast from '@/components/UndoToast'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import type { Question, Instructor, Category, Tag, SessionState, HistoryEntry } from '@/types'

interface Props {
  initialQuestions: Question[]
  instructors: Instructor[]
  categories: Category[]
  tags: Tag[]
}

interface SimplifiedSession {
  selectedInstructors: string[]
  selectedCategories: string[]
  selectedTags: string[]
  showLearned: boolean
  currentIndex: number
}

const defaultSession: SimplifiedSession = {
  selectedInstructors: [],
  selectedCategories: [],
  selectedTags: [],
  showLearned: false,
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

export default function FlashcardApp({ initialQuestions, instructors, categories, tags }: Props) {
  const [session, setSession] = useLocalStorage<SimplifiedSession>('0day-session-v3', defaultSession)
  const [learnedIds, setLearnedIds] = useLocalStorage<string[]>('0day-learned', [])

  const [items, setItems] = useState<Question[]>([])
  const [key, setKey] = useState(0)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [showUndo, setShowUndo] = useState(false)
  const [undoMessage, setUndoMessage] = useState('')

  const { selectedInstructors, selectedCategories, selectedTags, showLearned, currentIndex } = session

  const learnedSetRef = useRef(new Set(learnedIds))
  learnedSetRef.current = new Set(learnedIds)

  const isLearned = useCallback((item: Question) => learnedSetRef.current.has(item.id), [])

  const updateSession = useCallback((updates: Partial<SimplifiedSession>) => {
    setSession((prev: SimplifiedSession) => ({ ...prev, ...updates }))
  }, [setSession])

  const setSelectedInstructors = useCallback((ids: string[]) => updateSession({ selectedInstructors: ids }), [updateSession])
  const setSelectedCategories = useCallback((ids: string[]) => updateSession({ selectedCategories: ids }), [updateSession])
  const setSelectedTags = useCallback((ids: string[]) => updateSession({ selectedTags: ids }), [updateSession])
  const setShowLearned = useCallback((show: boolean) => updateSession({ showLearned: show }), [updateSession])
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
    includeLearned: boolean
  ) => {
    let filtered = [...questions]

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

    if (!includeLearned) {
      filtered = filtered.filter(q => !learnedSet.has(q.id))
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
    const baseFiltered = filterItems(initialQuestions, learnedSet, selectedInstructors, selectedCategories, selectedTags, true)
    const learnedCount = baseFiltered.filter(q => learnedSet.has(q.id)).length
    const toLearnCount = baseFiltered.filter(q => !learnedSet.has(q.id)).length
    return {
      total: baseFiltered.length,
      learned: learnedCount,
      toLearn: toLearnCount,
    }
  }, [initialQuestions, learnedSet, selectedInstructors, selectedCategories, selectedTags, filterItems])

  useEffect(() => {
    if (initialQuestions.length === 0) return

    const filteredItems = filterItems(initialQuestions, learnedSet, selectedInstructors, selectedCategories, selectedTags, showLearned)

    setItems(filteredItems)
    setSession(prev => ({
      ...prev,
      currentIndex: 0,
    }))
    setKey(k => k + 1)
  }, [initialQuestions, selectedInstructors, selectedCategories, selectedTags, showLearned, learnedSet])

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

    const wasAlreadyLearned = learnedSetRef.current.has(item.id)

    if (!wasAlreadyLearned) {
      setLearnedIds([...learnedIds, item.id])
      setUndoMessage('Oznaczono jako nauczone')
      removeCurrentItemAndAdvance()
    } else {
      setUndoMessage('Już nauczone')
      advanceToNext()
    }
    setShowUndo(true)
  }, [items, currentIndex, learnedIds, setLearnedIds, removeCurrentItemAndAdvance, advanceToNext])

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

    const wasLearned = learnedSetRef.current.has(item.id)

    if (wasLearned) {
      setLearnedIds(learnedIds.filter(i => i !== item.id))
      setUndoMessage('Cofnięto do nauki')
    } else {
      setUndoMessage('Pominięto')
    }
    setShowUndo(true)
    advanceToNext()
  }, [items, currentIndex, learnedIds, setLearnedIds, advanceToNext])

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
      setHistory([])
      const emptySet = new Set<string>()
      const newItems = filterItems(initialQuestions, emptySet, selectedInstructors, selectedCategories, selectedTags, showLearned)
      setItems(newItems)
      updateSession({ currentIndex: 0 })
      setKey(k => k + 1)
    }
  }, [setLearnedIds, filterItems, initialQuestions, selectedInstructors, selectedCategories, selectedTags, showLearned, updateSession])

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
    <main className="h-screen p-2 md:p-4 flex flex-col overflow-hidden">
      <div className="max-w-2xl mx-auto w-full flex flex-col h-full gap-2">
        <ProgressHeader
          current={items.length > 0 ? currentIndex + 1 : 0}
          total={items.length}
          learned={counts.learned}
          totalQuestions={counts.total}
          onShuffle={shuffle}
          onReset={resetProgress}
        />

        <div className="flex items-center justify-between px-1">
          <span className="text-caption text-[var(--foreground-secondary)]">
            {counts.toLearn} do nauki · {counts.learned} nauczone
          </span>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-caption text-[var(--foreground-secondary)]">
              Pokaż nauczone
            </span>
            <button
              role="switch"
              aria-checked={showLearned}
              onClick={() => setShowLearned(!showLearned)}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                showLearned ? 'bg-[var(--accent)]' : 'bg-[var(--control-bg)]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  showLearned ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </label>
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
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--success)]/10 flex items-center justify-center">
                    <svg className="w-6 h-6 text-[var(--success)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-headline text-[var(--foreground)] mb-1">
                    {counts.toLearn === 0 ? 'Wszystko nauczone!' : 'Brak pytań'}
                  </p>
                  <p className="text-caption text-[var(--foreground-secondary)]">
                    {counts.toLearn === 0 ? 'Świetna robota!' : 'Zmień filtry'}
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
