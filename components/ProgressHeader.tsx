'use client'

import { memo } from 'react'
import SaveIndicator from '@/components/SaveIndicator'

interface Props {
  current: number
  total: number
  learned: number
  totalQuestions: number
  onReset: () => void
  saveTrigger: number
  onShowShortcuts: () => void
  randomMode: boolean
  onRandomModeClick: () => void
}

function ProgressHeaderComponent({ current, total, learned, totalQuestions, onReset, saveTrigger, onShowShortcuts, randomMode, onRandomModeClick }: Props) {
  const progress = totalQuestions > 0 ? (learned / totalQuestions) * 100 : 0

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h1 className="text-title-3 text-[var(--foreground)] font-semibold">0-day</h1>
        <div className="flex items-center gap-1">
          <SaveIndicator trigger={saveTrigger} />
          <button
            onClick={onShowShortcuts}
            className="p-1.5 rounded-md hover:bg-[var(--control-bg)] active:scale-95 transition-all"
            aria-label="Skróty klawiszowe"
          >
            <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          <button
            onClick={onRandomModeClick}
            className={`p-1.5 rounded-md active:scale-95 transition-all ${
              randomMode
                ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                : 'hover:bg-[var(--control-bg)] text-[var(--foreground-tertiary)]'
            }`}
            aria-label={randomMode ? 'Wyłącz tryb losowy' : 'Włącz tryb losowy'}
            title={randomMode ? 'Tryb losowy (kliknij aby wyłączyć)' : 'Włącz tryb losowy'}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button
            onClick={onReset}
            className="p-1.5 rounded-md hover:bg-[var(--control-bg)] active:scale-95 transition-all"
            aria-label="Wyczyść postęp"
          >
            <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-3 bg-[var(--control-bg)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--success)] rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-subhead text-[var(--foreground-secondary)] tabular-nums min-w-[90px] text-right">
          {learned}/{totalQuestions} ({Math.round(progress)}%)
        </span>
      </div>

      {total > 0 && current > 0 && (
        <div className="text-center text-subhead text-[var(--foreground-secondary)]">
          Pytanie {current} z {total}
        </div>
      )}
    </div>
  )
}

export default memo(ProgressHeaderComponent)
