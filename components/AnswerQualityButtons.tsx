'use client'

import { type AnswerQuality, QUALITY_LABELS } from '@/lib/spacedRepetition'

interface Props {
  onSelect: (quality: AnswerQuality) => void
}

const qualityConfig: { quality: AnswerQuality; color: string; shortcut: string }[] = [
  { quality: 0, color: 'var(--danger)', shortcut: '1' },
  { quality: 1, color: 'var(--warning)', shortcut: '2' },
  { quality: 2, color: 'var(--success)', shortcut: '3' },
  { quality: 3, color: 'var(--accent)', shortcut: '4' },
]

export default function AnswerQualityButtons({ onSelect }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {qualityConfig.map(({ quality, color, shortcut }) => (
        <button
          key={quality}
          onClick={() => onSelect(quality)}
          className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl transition-all hover:scale-105 active:scale-95"
          style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
        >
          <span
            className="text-subhead font-medium"
            style={{ color }}
          >
            {QUALITY_LABELS[quality]}
          </span>
          <kbd className="text-caption text-[var(--foreground-tertiary)] opacity-60">
            {shortcut}
          </kbd>
        </button>
      ))}
    </div>
  )
}
