'use client'

import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import QuestionCard from '@/components/QuestionCard'
import EmptyCard from '@/components/EmptyCard'
import ProgressHeader from '@/components/ProgressHeader'
import FilterPanel from '@/components/FilterPanel'
import FilterChips from '@/components/FilterChips'
import UndoToast from '@/components/UndoToast'
import SearchInput from '@/components/SearchInput'
import KeyboardShortcutsModal from '@/components/KeyboardShortcutsModal'
import ConfirmModal from '@/components/ConfirmModal'
import { useFlashcardSession } from '@/hooks/useFlashcardSession'
import { useFlashcardProgress } from '@/hooks/useFlashcardProgress'
import { applyFilters, filterByViewMode, filterByBookmarked } from '@/lib/filters'
import { sortByDueDate, type AnswerQuality } from '@/lib/spacedRepetition'
import type { Question, Instructor, Category, Tag } from '@/types'

interface Props {
  initialQuestions: Question[]
  instructors: Instructor[]
  categories: Category[]
  tags: Tag[]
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
  const {
    selectedInstructors,
    selectedCategories,
    selectedTags,
    viewMode,
    currentIndex,
    randomMode,
    setSelectedInstructors,
    setSelectedCategories,
    setSelectedTags,
    setViewMode,
    setCurrentIndex,
    setRandomMode,
    updateSession,
    clearFilters: clearSessionFilters,
  } = useFlashcardSession()

  const {
    learnedIds,
    learnedSet,
    bookmarkedIds,
    bookmarkedSet,
    reviews,
    history,
    isLearned,
    isBookmarked,
    addToHistory,
    markAsLearned: progressMarkAsLearned,
    markAsNotLearned: progressMarkAsNotLearned,
    toggleBookmark: progressToggleBookmark,
    undo: progressUndo,
    resetProgress,
    setLearnedIds,
  } = useFlashcardProgress()

  const [items, setItems] = useState<Question[]>([])
  const [key, setKey] = useState(0)
  const [showUndo, setShowUndo] = useState(false)
  const [undoMessage, setUndoMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showConfirmReset, setShowConfirmReset] = useState(false)
  const [saveTrigger, setSaveTrigger] = useState(0)
  const [onlyBookmarked, setOnlyBookmarked] = useState(false)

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
  }, [instructorOptions, tagOptions, selectedInstructors, selectedTags, updateSession])

  const { filteredItems, counts } = useMemo(() => {
    const filtered = applyFilters(initialQuestions, {
      search: searchQuery,
      instructorIds: selectedInstructors,
      categoryIds: selectedCategories,
      tagIds: selectedTags,
    })

    const withBookmarkFilter = filterByBookmarked(filtered, bookmarkedSet, onlyBookmarked)
    const byStatus = filterByViewMode(withBookmarkFilter, learnedSet, bookmarkedSet, viewMode)
    const sorted = sortByDueDate(byStatus, reviews)

    const learnedCount = withBookmarkFilter.filter(q => learnedSet.has(q.id)).length
    const toLearnCount = withBookmarkFilter.filter(q => !learnedSet.has(q.id)).length
    const bookmarkedCount = filtered.filter(q => bookmarkedSet.has(q.id)).length

    return {
      filteredItems: sorted,
      counts: {
        total: withBookmarkFilter.length,
        learned: learnedCount,
        toLearn: toLearnCount,
        bookmarked: bookmarkedCount,
      }
    }
  }, [initialQuestions, learnedSet, bookmarkedSet, selectedInstructors, selectedCategories, selectedTags, searchQuery, onlyBookmarked, viewMode, reviews])

  const prevFiltersRef = useRef<string>('')
  const prevRandomModeRef = useRef(randomMode)

  useEffect(() => {
    if (initialQuestions.length === 0) return

    const filtersKey = JSON.stringify([selectedInstructors, selectedCategories, selectedTags, viewMode, searchQuery, onlyBookmarked])
    const filtersChanged = prevFiltersRef.current !== filtersKey
    prevFiltersRef.current = filtersKey

    const randomModeJustEnabled = randomMode && !prevRandomModeRef.current
    const randomModeJustDisabled = !randomMode && prevRandomModeRef.current
    prevRandomModeRef.current = randomMode

    const shouldShuffle = randomMode && (filtersChanged || randomModeJustEnabled)

    if (shouldShuffle) {
      setItems(shuffleArray(filteredItems))
    } else if (randomModeJustDisabled || filtersChanged) {
      setItems(filteredItems)
    }

    if (filtersChanged || randomModeJustEnabled || randomModeJustDisabled) {
      setCurrentIndex(0)
      setKey(k => k + 1)
    }
  }, [filteredItems, randomMode, initialQuestions.length, selectedInstructors, selectedCategories, selectedTags, viewMode, searchQuery, onlyBookmarked, setCurrentIndex])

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

  const advanceToNext = useCallback((loop = false) => {
    if (items.length === 0) return

    if (currentIndex < items.length - 1) {
      setCurrentIndex(i => i + 1)
    } else if (loop) {
      setCurrentIndex(0)
    } else {
      return
    }
    setKey(k => k + 1)
  }, [currentIndex, items.length, setCurrentIndex])

  const markAsLearned = useCallback(() => {
    if (items.length === 0) return
    const item = items[currentIndex]
    const isAlreadyLearned = learnedSet.has(item.id)

    addToHistory({
      action: 'learned',
      itemId: item.id,
      previousIndex: currentIndex,
      previousLearnedIds: [...learnedIds],
      previousItems: [...items],
    })

    const quality: AnswerQuality = 2
    progressMarkAsLearned(item.id, quality)

    if (viewMode === 'to-learn') {
      setUndoMessage('Oznaczono jako nauczone')
      removeCurrentItemAndAdvance()
    } else if (viewMode === 'bookmarked') {
      setUndoMessage(isAlreadyLearned ? 'Nadal pamiętam' : 'Oznaczono jako nauczone')
      advanceToNext(true)
    } else {
      setUndoMessage('Nadal pamiętam')
      advanceToNext(true)
    }
    setSaveTrigger(t => t + 1)
    setShowUndo(true)
  }, [items, currentIndex, learnedIds, learnedSet, viewMode, addToHistory, progressMarkAsLearned, removeCurrentItemAndAdvance, advanceToNext])

  const markAsNotLearned = useCallback(() => {
    if (items.length === 0) return
    const item = items[currentIndex]
    const isCurrentlyLearned = learnedSet.has(item.id)

    addToHistory({
      action: 'not-learned',
      itemId: item.id,
      previousIndex: currentIndex,
      previousLearnedIds: [...learnedIds],
      previousItems: [...items],
    })

    const quality: AnswerQuality = 0
    progressMarkAsNotLearned(item.id, quality)

    if (viewMode === 'learned') {
      setUndoMessage('Przeniesiono do przerobienia')
      removeCurrentItemAndAdvance()
    } else if (viewMode === 'bookmarked') {
      setUndoMessage(isCurrentlyLearned ? 'Przeniesiono do przerobienia' : 'Do powtórki')
      advanceToNext(true)
    } else {
      setUndoMessage('Do powtórki')
      advanceToNext()
    }
    setSaveTrigger(t => t + 1)
    setShowUndo(true)
  }, [items, currentIndex, learnedIds, learnedSet, viewMode, addToHistory, progressMarkAsNotLearned, removeCurrentItemAndAdvance, advanceToNext])

  const toggleBookmark = useCallback(() => {
    if (items.length === 0) return
    const item = items[currentIndex]

    const isNowBookmarked = progressToggleBookmark(item.id)
    setUndoMessage(isNowBookmarked ? 'Zapisano' : 'Usunięto z zapisanych')
    setSaveTrigger(t => t + 1)
    setShowUndo(true)
  }, [items, currentIndex, progressToggleBookmark])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

    if (e.key === '?') {
      e.preventDefault()
      setShowShortcuts(true)
      return
    }

    if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
      e.preventDefault()
      toggleBookmark()
      return
    }

    if (items.length === 0) return

    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      markAsNotLearned()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      markAsLearned()
    }
  }, [items.length, markAsNotLearned, markAsLearned, toggleBookmark])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const undo = useCallback(() => {
    const success = progressUndo(setItems, setCurrentIndex)
    if (success) {
      setKey(k => k + 1)
      setShowUndo(false)
    }
  }, [progressUndo, setCurrentIndex])

  const shuffle = useCallback(() => {
    const shuffled = shuffleArray(items)
    setItems(shuffled)
    setCurrentIndex(0)
    setKey(k => k + 1)
  }, [items, setCurrentIndex])

  const confirmResetProgress = useCallback(() => {
    resetProgress()
    const filtered = applyFilters(initialQuestions, {
      search: searchQuery,
      instructorIds: selectedInstructors,
      categoryIds: selectedCategories,
      tagIds: selectedTags,
    })
    setItems(filtered)
    updateSession({ currentIndex: 0, viewMode: 'to-learn' })
    setKey(k => k + 1)
    setShowConfirmReset(false)
  }, [resetProgress, initialQuestions, selectedInstructors, selectedCategories, selectedTags, searchQuery, updateSession])

  const clearFilters = useCallback(() => {
    clearSessionFilters()
    setSearchQuery('')
  }, [clearSessionFilters])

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
  const hasFilters = selectedInstructors.length > 0 || selectedCategories.length > 0 || selectedTags.length > 0 || searchQuery.trim().length > 0 || onlyBookmarked

  return (
    <main className="h-full p-2 md:p-4 flex flex-col overflow-hidden" id="main-content">
      <a href="#main-content" className="skip-link">
        Przejdź do treści
      </a>

      <div className="max-w-2xl mx-auto w-full flex flex-col h-full gap-2">
        <ProgressHeader
          current={items.length > 0 ? currentIndex + 1 : 0}
          total={items.length}
          learned={counts.learned}
          totalQuestions={counts.total}
          onReset={() => setShowConfirmReset(true)}
          saveTrigger={saveTrigger}
          onShowShortcuts={() => setShowShortcuts(true)}
          randomMode={randomMode}
          onRandomModeClick={() => setRandomMode(!randomMode)}
        />

        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <div className="flex bg-[var(--control-bg)] rounded-lg p-1">
          <button
            onClick={() => setViewMode('to-learn')}
            className={`flex-1 py-2 px-3 rounded-md text-subhead font-medium transition-all ${
              viewMode === 'to-learn'
                ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                : 'text-[var(--foreground-secondary)]'
            }`}
          >
            Do przerobienia ({counts.toLearn})
          </button>
          <button
            onClick={() => setViewMode('learned')}
            className={`flex-1 py-2 px-3 rounded-md text-subhead font-medium transition-all ${
              viewMode === 'learned'
                ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                : 'text-[var(--foreground-secondary)]'
            }`}
          >
            Nauczone ({counts.learned})
          </button>
          <button
            onClick={() => setViewMode('bookmarked')}
            className={`flex-1 py-2 px-3 rounded-md text-subhead font-medium transition-all ${
              viewMode === 'bookmarked'
                ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                : 'text-[var(--foreground-secondary)]'
            }`}
          >
            Zapisane ({counts.bookmarked})
          </button>
        </div>

        <button
          onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-subhead transition-all ${
            onlyBookmarked
              ? 'bg-[var(--warning)]/15 text-[var(--warning)]'
              : 'bg-[var(--control-bg)] text-[var(--foreground-secondary)]'
          }`}
        >
          <svg className={`w-4 h-4 ${onlyBookmarked ? 'text-[var(--warning)]' : ''}`} fill={onlyBookmarked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          <span>Tylko zapisane</span>
        </button>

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

        <div className="flex-1 min-h-0 relative" role="region" aria-live="polite" aria-atomic="true">
          {currentItem ? (
            <div key={`card-${key}`} className="h-full">
              <QuestionCard
                item={currentItem}
                onSwipeLeft={markAsNotLearned}
                onSwipeRight={markAsLearned}
                isLearned={isLearned(currentItem)}
                isBookmarked={isBookmarked(currentItem)}
                onToggleBookmark={toggleBookmark}
              />
            </div>
          ) : (
            <div className="h-full">
              <EmptyCard
                viewMode={viewMode}
                hasFilters={hasFilters || onlyBookmarked}
                counts={counts}
                onClearFilters={() => {
                  clearFilters()
                  setOnlyBookmarked(false)
                }}
                onGoToLearned={() => setViewMode('learned')}
              />
            </div>
          )}
        </div>
      </div>

      <UndoToast
        message={undoMessage}
        isVisible={showUndo}
        onUndo={undo}
        onDismiss={() => setShowUndo(false)}
      />

      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />

      <ConfirmModal
        isOpen={showConfirmReset}
        title="Wyczyść postęp"
        message="Czy na pewno chcesz wyczyścić cały postęp? Ta operacja usunie wszystkie nauczone pytania i zapisane."
        confirmLabel="Wyczyść"
        cancelLabel="Anuluj"
        variant="danger"
        onConfirm={confirmResetProgress}
        onCancel={() => setShowConfirmReset(false)}
      />
    </main>
  )
}
