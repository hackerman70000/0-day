'use client'

import { memo } from 'react'

interface Option {
  id: string
  label: string
}

interface Props {
  instructorOptions: Option[]
  categoryOptions: Option[]
  tagOptions: Option[]
  selectedInstructors: string[]
  selectedCategories: string[]
  selectedTags: string[]
  onRemoveInstructor: (id: string) => void
  onRemoveCategory: (id: string) => void
  onRemoveTag: (id: string) => void
  onClearAll: () => void
}

function FilterChipsComponent({
  instructorOptions,
  categoryOptions,
  tagOptions,
  selectedInstructors,
  selectedCategories,
  selectedTags,
  onRemoveInstructor,
  onRemoveCategory,
  onRemoveTag,
  onClearAll,
}: Props) {
  const hasFilters = selectedInstructors.length > 0 || selectedCategories.length > 0 || selectedTags.length > 0

  if (!hasFilters) return null

  const getLabel = (options: Option[], id: string) => options.find(o => o.id === id)?.label || id

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {selectedInstructors.map(id => (
        <Chip
          key={`i-${id}`}
          label={getLabel(instructorOptions, id)}
          onRemove={() => onRemoveInstructor(id)}
          color="blue"
        />
      ))}
      {selectedCategories.map(id => (
        <Chip
          key={`c-${id}`}
          label={getLabel(categoryOptions, id)}
          onRemove={() => onRemoveCategory(id)}
          color="green"
        />
      ))}
      {selectedTags.map(id => (
        <Chip
          key={`t-${id}`}
          label={getLabel(tagOptions, id)}
          onRemove={() => onRemoveTag(id)}
          color="purple"
        />
      ))}
      <button
        onClick={onClearAll}
        className="text-caption text-[var(--foreground-secondary)] hover:text-[var(--foreground)] px-2 py-1 transition-colors"
      >
        Wyczyść
      </button>
    </div>
  )
}

const Chip = memo(function Chip({ label, onRemove, color }: { label: string; onRemove: () => void; color: 'blue' | 'green' | 'purple' }) {
  const colors = {
    blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    green: 'bg-green-500/15 text-green-600 dark:text-green-400',
    purple: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
  }

  return (
    <span className={`inline-flex items-center gap-1 text-caption px-2 py-1 rounded-full ${colors[color]}`}>
      <span className="max-w-[120px] truncate">{label}</span>
      <button
        onClick={onRemove}
        className="hover:bg-black/10 dark:hover:bg-white/10 rounded-full p-0.5 transition-colors"
        aria-label={`Usuń ${label}`}
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </span>
  )
})

export default memo(FilterChipsComponent)
