'use client'

import { useState, useRef, useEffect, memo } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

function SearchInputComponent({ value, onChange, placeholder = 'Szukaj pytań...' }: Props) {
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
      if (e.key === 'Escape' && isFocused) {
        inputRef.current?.blur()
        onChange('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFocused, onChange])

  return (
    <div className={`relative flex items-center transition-all ${
      isFocused ? 'ring-2 ring-[var(--accent)]/30' : ''
    } bg-[var(--control-bg)] rounded-lg`}>
      <svg
        className="absolute left-3 w-4 h-4 text-[var(--foreground-tertiary)]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className="w-full py-2 pl-9 pr-8 bg-transparent text-subhead text-[var(--foreground)] placeholder:text-[var(--foreground-tertiary)] outline-none"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2 p-1 rounded hover:bg-[var(--background-tertiary)] transition-colors"
        >
          <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      {!value && !isFocused && (
        <span className="absolute right-2 text-caption text-[var(--foreground-tertiary)] hidden sm:block">
          ⌘K
        </span>
      )}
    </div>
  )
}

export default memo(SearchInputComponent)
