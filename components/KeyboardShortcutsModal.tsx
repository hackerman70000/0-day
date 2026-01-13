'use client'

import { memo, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  isOpen: boolean
  onClose: () => void
}

const shortcuts = [
  { keys: ['Space'], description: 'Pokaż/ukryj odpowiedź' },
  { keys: ['→'], description: 'Oznacz jako nauczone' },
  { keys: ['←'], description: 'Nie umiem / do powtórki' },
  { keys: ['⌘', 'K'], description: 'Szukaj pytań' },
  { keys: ['⌘', 'B'], description: 'Zapisz/usuń z zapisanych' },
  { keys: ['?'], description: 'Pokaż skróty klawiszowe' },
  { keys: ['Esc'], description: 'Zamknij okno' },
]

function KeyboardShortcutsModalComponent({ isOpen, onClose }: Props) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousActiveElement = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement
      closeButtonRef.current?.focus()
    } else if (previousActiveElement.current) {
      previousActiveElement.current.focus()
      previousActiveElement.current = null
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return

      if (e.key === 'Escape') {
        onClose()
        return
      }

      if (e.key === 'Tab') {
        e.preventDefault()
        closeButtonRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
          >
            <div className="card p-6 m-4">
              <div className="flex items-center justify-between mb-4">
                <h2 id="shortcuts-title" className="text-title-3 text-[var(--foreground)] font-semibold">
                  Skróty klawiszowe
                </h2>
                <button
                  ref={closeButtonRef}
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-[var(--control-bg)] transition-colors"
                  aria-label="Zamknij"
                >
                  <svg className="w-5 h-5 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-3">
                {shortcuts.map((shortcut, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-body text-[var(--foreground-secondary)]">
                      {shortcut.description}
                    </span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, j) => (
                        <kbd
                          key={j}
                          className="px-2 py-1 text-caption font-medium bg-[var(--control-bg)] text-[var(--foreground)] rounded-md border border-[var(--separator)]"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-4 pt-4 border-t border-[var(--separator)] text-caption text-[var(--foreground-tertiary)]">
                Naciśnij ? w dowolnym momencie, aby zobaczyć te skróty
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default memo(KeyboardShortcutsModalComponent)
