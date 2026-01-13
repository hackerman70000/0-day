'use client'

import { useState, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import MultiSelectDropdown from './MultiSelectDropdown'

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
  onInstructorsChange: (ids: string[]) => void
  onCategoriesChange: (ids: string[]) => void
  onTagsChange: (ids: string[]) => void
}

function FilterPanelComponent({
  instructorOptions,
  categoryOptions,
  tagOptions,
  selectedInstructors,
  selectedCategories,
  selectedTags,
  onInstructorsChange,
  onCategoriesChange,
  onTagsChange,
}: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const activeCount = selectedInstructors.length + selectedCategories.length + selectedTags.length

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
          activeCount > 0
            ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
            : 'bg-[var(--control-bg)] text-[var(--foreground-secondary)]'
        }`}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span className="text-subhead">
            {activeCount > 0 ? `Filtry (${activeCount})` : 'Filtry'}
          </span>
        </div>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'visible' }}
          >
            <div className="pt-2 flex flex-col gap-2">
              <MultiSelectDropdown
                options={instructorOptions}
                selected={selectedInstructors}
                onChange={onInstructorsChange}
                placeholder="Prowadzący"
                searchPlaceholder="Szukaj prowadzącego..."
                ariaLabel="Filtruj po prowadzących"
              />
              <MultiSelectDropdown
                options={categoryOptions}
                selected={selectedCategories}
                onChange={onCategoriesChange}
                placeholder="Kategorie"
                searchPlaceholder="Szukaj kategorii..."
                ariaLabel="Filtruj po kategoriach"
              />
              <MultiSelectDropdown
                options={tagOptions}
                selected={selectedTags}
                onChange={onTagsChange}
                placeholder="Tagi"
                searchPlaceholder="Szukaj tagu..."
                ariaLabel="Filtruj po tagach"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default memo(FilterPanelComponent)
