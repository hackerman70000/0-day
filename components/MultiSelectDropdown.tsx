'use client'

import { useState, useRef, useEffect, useMemo } from 'react'

interface Option {
  id: string
  label: string
}

interface Props {
  options: Option[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder: string
  searchPlaceholder?: string
  ariaLabel: string
}

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <div
      className={`w-4 h-4 min-w-4 min-h-4 rounded flex items-center justify-center transition-all flex-shrink-0 ${
        checked
          ? 'bg-[var(--accent)]'
          : 'bg-[var(--background-secondary)] border border-[var(--separator)]'
      }`}
    >
      {checked && (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </div>
  )
}

export default function MultiSelectDropdown({
  options,
  selected,
  onChange,
  placeholder,
  searchPlaceholder = 'Szukaj...',
  ariaLabel,
}: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options
    const searchLower = search.toLowerCase()
    return options.filter(opt => opt.label.toLowerCase().includes(searchLower))
  }, [options, search])

  const toggleOption = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id))
    } else {
      onChange([...selected, id])
    }
  }

  const removeOption = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(selected.filter(s => s !== id))
  }

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange([])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setIsOpen(!isOpen)
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  const selectedLabels = selected
    .map(id => options.find(opt => opt.id === id)?.label)
    .filter(Boolean)

  return (
    <div ref={containerRef} className="relative">
      <div
        role="combobox"
        tabIndex={0}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="w-full flex items-center gap-2 bg-[var(--control-bg)] px-3 py-2 rounded-lg text-subhead text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
      >
        <div className="flex-1 flex flex-wrap gap-1 min-h-[24px]">
          {selected.length === 0 ? (
            <span className="text-[var(--foreground-secondary)]">{placeholder}</span>
          ) : selected.length <= 2 ? (
            selectedLabels.map((label, i) => (
              <span
                key={selected[i]}
                className="inline-flex items-center gap-1 bg-[var(--accent)]/15 text-[var(--accent)] text-caption px-2 py-0.5 rounded-full"
              >
                {label}
                <button
                  type="button"
                  onClick={(e) => removeOption(selected[i], e)}
                  className="hover:bg-[var(--accent)]/20 rounded-full p-0.5"
                  aria-label={`Usuń ${label}`}
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))
          ) : (
            <span className="inline-flex items-center gap-1 bg-[var(--accent)]/15 text-[var(--accent)] text-caption px-2 py-0.5 rounded-full">
              {selected.length} wybrane
            </span>
          )}
        </div>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="p-1 hover:bg-[var(--foreground)]/10 rounded"
            aria-label="Wyczyść wszystkie"
          >
            <svg className="w-4 h-4 text-[var(--foreground-secondary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        <svg
          className={`w-4 h-4 text-[var(--foreground-secondary)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {isOpen && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 rounded-xl shadow-2xl overflow-hidden border border-[var(--separator)] bg-[var(--background)] dark:bg-[#1c1c1e] max-h-[60vh]">
          <div className="p-2 border-b border-[var(--separator)]">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-[var(--control-bg)] px-3 py-2 rounded-lg text-subhead text-[var(--foreground)] placeholder:text-[var(--foreground-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
          <div className="max-h-60 overflow-y-auto" role="listbox">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-caption text-[var(--foreground-secondary)]">
                Brak wyników
              </div>
            ) : (
              filteredOptions.map(opt => {
                const isSelected = selected.includes(opt.id)
                return (
                  <div
                    key={opt.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => toggleOption(opt.id)}
                    className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--accent)]/10'
                        : 'hover:bg-[var(--control-bg)]'
                    }`}
                  >
                    <Checkbox checked={isSelected} />
                    <span className="text-subhead text-[var(--foreground)]">{opt.label}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
