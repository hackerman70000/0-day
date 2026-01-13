'use client'

import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { ViewMode } from '@/lib/filters'

interface SessionState {
  selectedInstructors: string[]
  selectedCategories: string[]
  selectedTags: string[]
  viewMode: ViewMode
  currentIndex: number
}

const defaultSession: SessionState = {
  selectedInstructors: [],
  selectedCategories: [],
  selectedTags: [],
  viewMode: 'to-learn',
  currentIndex: 0,
}

export function useFlashcardSession() {
  const [session, setSession] = useLocalStorage<SessionState>('0day-session-v4', defaultSession)

  const { selectedInstructors, selectedCategories, selectedTags, viewMode, currentIndex } = session

  const updateSession = useCallback((updates: Partial<SessionState>) => {
    setSession((prev: SessionState) => ({ ...prev, ...updates }))
  }, [setSession])

  const setSelectedInstructors = useCallback((ids: string[]) => {
    updateSession({ selectedInstructors: ids })
  }, [updateSession])

  const setSelectedCategories = useCallback((ids: string[]) => {
    updateSession({ selectedCategories: ids })
  }, [updateSession])

  const setSelectedTags = useCallback((ids: string[]) => {
    updateSession({ selectedTags: ids })
  }, [updateSession])

  const setViewMode = useCallback((mode: ViewMode) => {
    updateSession({ viewMode: mode })
  }, [updateSession])

  const setCurrentIndex = useCallback((index: number | ((prev: number) => number)) => {
    setSession((prev: SessionState) => ({
      ...prev,
      currentIndex: typeof index === 'function' ? index(prev.currentIndex) : index
    }))
  }, [setSession])

  const clearFilters = useCallback(() => {
    updateSession({
      selectedInstructors: [],
      selectedCategories: [],
      selectedTags: [],
    })
  }, [updateSession])

  return {
    selectedInstructors,
    selectedCategories,
    selectedTags,
    viewMode,
    currentIndex,
    setSelectedInstructors,
    setSelectedCategories,
    setSelectedTags,
    setViewMode,
    setCurrentIndex,
    updateSession,
    clearFilters,
  }
}
