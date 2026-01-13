'use client'

import { memo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  message: string
  isVisible: boolean
  onUndo: () => void
  onDismiss: () => void
  duration?: number
}

function UndoToastComponent({
  message,
  isVisible,
  onUndo,
  onDismiss,
  duration = 5000,
}: Props) {
  useEffect(() => {
    if (!isVisible) return

    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [isVisible, duration, onDismiss])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && isVisible) {
        e.preventDefault()
        onUndo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isVisible, onUndo])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
          }}
          className="fixed left-1/2 -translate-x-1/2 z-50 safe-area-bottom"
          style={{ bottom: 'max(2rem, calc(env(safe-area-inset-bottom, 0px) + 1rem))' }}
        >
          <div className="flex items-center gap-3 px-5 py-3 bg-[var(--background-secondary)] rounded-full shadow-lg border border-[var(--separator)]">
            <span className="text-subhead text-[var(--foreground)]">
              {message}
            </span>
            <button
              onClick={onUndo}
              className="text-subhead font-semibold text-[var(--accent)] hover:opacity-80 transition-opacity"
            >
              Cofnij
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default memo(UndoToastComponent)
