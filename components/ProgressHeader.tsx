'use client'

interface Props {
  current: number
  total: number
  learned: number
  totalQuestions: number
  onShuffle: () => void
  onReset: () => void
}

export default function ProgressHeader({ current, total, learned, totalQuestions, onShuffle, onReset }: Props) {
  const progress = totalQuestions > 0 ? (learned / totalQuestions) * 100 : 0

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h1 className="text-title-3 text-[var(--foreground)] font-semibold">0-day</h1>
        <div className="flex items-center gap-1">
          <button
            onClick={onShuffle}
            className="p-1.5 rounded-md hover:bg-[var(--control-bg)] active:scale-95 transition-all"
            aria-label="Losuj pytania"
          >
            <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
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
        <div className="flex-1 h-2 bg-[var(--control-bg)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--success)] rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-caption text-[var(--foreground-secondary)] tabular-nums min-w-[80px] text-right">
          {learned}/{totalQuestions} ({Math.round(progress)}%)
        </span>
      </div>

      {total > 0 && current > 0 && (
        <div className="text-center text-caption text-[var(--foreground-secondary)]">
          Pytanie {current} z {total}
        </div>
      )}
    </div>
  )
}
