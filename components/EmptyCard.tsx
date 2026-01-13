'use client'

import { memo } from 'react'
import type { ViewMode } from '@/lib/filters'

interface Props {
  viewMode: ViewMode
  hasFilters: boolean
  counts: {
    learned: number
    toLearn: number
    bookmarked: number
  }
  onClearFilters: () => void
  onGoToLearned: () => void
}

function EmptyCardComponent({ viewMode, hasFilters, counts, onClearFilters, onGoToLearned }: Props) {
  const getIcon = () => {
    if (viewMode === 'to-learn' && counts.toLearn === 0) {
      return (
        <svg className="w-8 h-8 text-[var(--success)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )
    }
    if (viewMode === 'bookmarked') {
      return (
        <svg className="w-8 h-8 text-[var(--warning)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      )
    }
    return (
      <svg className="w-8 h-8 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    )
  }

  const getIconBg = () => {
    if (viewMode === 'to-learn' && counts.toLearn === 0) return 'bg-[var(--success)]/10'
    if (viewMode === 'bookmarked') return 'bg-[var(--warning)]/10'
    return 'bg-[var(--accent)]/10'
  }

  const getTitle = () => {
    if (viewMode === 'to-learn') {
      return counts.toLearn === 0 ? 'Wszystko nauczone!' : 'Brak pytań'
    }
    if (viewMode === 'learned') {
      return counts.learned === 0 ? 'Brak nauczonych' : 'Brak pytań'
    }
    return counts.bookmarked === 0 ? 'Brak zapisanych' : 'Brak pytań'
  }

  const getSubtitle = () => {
    if (viewMode === 'to-learn') {
      return counts.toLearn === 0 ? 'Świetna robota! Sprawdź zakładkę "Nauczone"' : 'Zmień filtry lub wyczyść wyszukiwanie'
    }
    if (viewMode === 'learned') {
      return counts.learned === 0 ? 'Ucz się, aby dodać pytania tutaj' : 'Zmień filtry lub wyczyść wyszukiwanie'
    }
    return counts.bookmarked === 0 ? 'Użyj ⌘B, aby zapisać pytania' : 'Zmień filtry lub wyczyść wyszukiwanie'
  }

  const showClearFilters = hasFilters
  const showGoToLearned = viewMode === 'to-learn' && counts.toLearn === 0 && counts.learned > 0

  return (
    <div className="w-full max-w-2xl mx-auto h-full">
      <div className="w-full h-full card p-4 flex flex-col items-center justify-center">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${getIconBg()}`}>
          {getIcon()}
        </div>

        <h2 className="text-title-2 text-[var(--foreground)] font-semibold mb-2 text-center">
          {getTitle()}
        </h2>

        <p className="text-body text-[var(--foreground-secondary)] text-center mb-6 max-w-xs">
          {getSubtitle()}
        </p>

        {showClearFilters && (
          <button
            onClick={onClearFilters}
            className="px-5 py-2.5 bg-[var(--accent)] text-white rounded-xl text-subhead font-medium transition-all hover:opacity-90 active:scale-[0.98]"
          >
            Wyczyść filtry
          </button>
        )}

        {showGoToLearned && (
          <button
            onClick={onGoToLearned}
            className="px-5 py-2.5 bg-[var(--accent)] text-white rounded-xl text-subhead font-medium transition-all hover:opacity-90 active:scale-[0.98]"
          >
            Przejdź do nauczonych
          </button>
        )}
      </div>
    </div>
  )
}

export default memo(EmptyCardComponent)
