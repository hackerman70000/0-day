'use client'

import { useState, useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { type CardReview, DEFAULT_REVIEW, calculateNextReview, type AnswerQuality } from '@/lib/spacedRepetition'
import type { Question, HistoryEntry } from '@/types'

const HISTORY_LIMIT = 10

export function useFlashcardProgress() {
  const [learnedIds, setLearnedIds] = useLocalStorage<string[]>('0day-learned', [])
  const [reviews, setReviews] = useLocalStorage<Record<string, CardReview>>('0day-reviews', {})
  const [bookmarkedIds, setBookmarkedIds] = useLocalStorage<string[]>('0day-bookmarks', [])
  const [history, setHistory] = useState<HistoryEntry[]>([])

  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds])
  const bookmarkedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds])

  const isLearned = useCallback((item: Question) => learnedSet.has(item.id), [learnedSet])
  const isBookmarked = useCallback((item: Question) => bookmarkedSet.has(item.id), [bookmarkedSet])

  const addToHistory = useCallback((entry: HistoryEntry) => {
    setHistory(prev => [...prev.slice(-HISTORY_LIMIT + 1), entry])
  }, [])

  const markAsLearned = useCallback((itemId: string, quality: AnswerQuality = 2) => {
    const currentReview = reviews[itemId] || DEFAULT_REVIEW
    setReviews(prev => ({
      ...prev,
      [itemId]: calculateNextReview(currentReview, quality),
    }))

    if (!learnedSet.has(itemId)) {
      setLearnedIds([...learnedIds, itemId])
      return true
    }
    return false
  }, [reviews, setReviews, learnedSet, learnedIds, setLearnedIds])

  const markAsNotLearned = useCallback((itemId: string, quality: AnswerQuality = 0) => {
    const currentReview = reviews[itemId] || DEFAULT_REVIEW
    setReviews(prev => ({
      ...prev,
      [itemId]: calculateNextReview(currentReview, quality),
    }))

    if (learnedSet.has(itemId)) {
      setLearnedIds(learnedIds.filter(i => i !== itemId))
      return true
    }
    return false
  }, [reviews, setReviews, learnedSet, learnedIds, setLearnedIds])

  const toggleBookmark = useCallback((itemId: string): boolean => {
    if (bookmarkedSet.has(itemId)) {
      setBookmarkedIds(bookmarkedIds.filter(id => id !== itemId))
      return false
    } else {
      setBookmarkedIds([...bookmarkedIds, itemId])
      return true
    }
  }, [bookmarkedIds, bookmarkedSet, setBookmarkedIds])

  const undo = useCallback((
    setItems: (items: Question[]) => void,
    setCurrentIndex: (index: number) => void
  ) => {
    if (history.length === 0) return false

    const lastAction = history[history.length - 1]
    setLearnedIds(lastAction.previousLearnedIds)
    setItems(lastAction.previousItems)
    setCurrentIndex(lastAction.previousIndex)
    setHistory(prev => prev.slice(0, -1))
    return true
  }, [history, setLearnedIds])

  const resetProgress = useCallback(() => {
    setLearnedIds([])
    setReviews({})
    setBookmarkedIds([])
    setHistory([])
  }, [setLearnedIds, setReviews, setBookmarkedIds])

  return {
    learnedIds,
    learnedSet,
    bookmarkedIds,
    bookmarkedSet,
    reviews,
    history,
    isLearned,
    isBookmarked,
    addToHistory,
    markAsLearned,
    markAsNotLearned,
    toggleBookmark,
    undo,
    resetProgress,
    setLearnedIds,
  }
}
