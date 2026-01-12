'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useSwipeCard } from '@/hooks/useSwipeCard'
import SwipeOverlay from '@/components/SwipeOverlay'
import type { Question } from '@/types'

interface Props {
  item: Question
  onSwipeLeft: () => void
  onSwipeRight: () => void
  isLearned: boolean
  showHints?: boolean
}

const appleSpring = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
  mass: 0.8,
}

export default function QuestionCard({ item, onSwipeLeft, onSwipeRight, isLearned, showHints = true }: Props) {
  const [flipped, setFlipped] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyQuestion = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await navigator.clipboard.writeText(item.question)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCardClick = () => {
    if (item.aiAnswer || item.answer) {
      setFlipped(!flipped)
    }
  }

  const {
    x,
    rotate,
    scale,
    exitX,
    leftOverlayOpacity,
    rightOverlayOpacity,
    handleDragEnd
  } = useSwipeCard(onSwipeLeft, onSwipeRight)

  const instructorNames = item.instructors
    .map(i => i.lastName)
    .join(', ')

  const hasAnswer = item.aiAnswer || item.answer

  return (
    <div className="relative w-full max-w-2xl mx-auto h-full">
      <SwipeOverlay leftOpacity={leftOverlayOpacity} rightOpacity={rightOverlayOpacity} />

      <motion.div
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ x, rotate, scale }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.4}
        onDragEnd={handleDragEnd}
        animate={{ x: exitX }}
        transition={appleSpring}
      >
        <div
          className="w-full h-full card-apple p-4 flex flex-col relative overflow-hidden"
          onClick={handleCardClick}
        >
          <AnimatePresence mode="wait">
            {!flipped ? (
              <motion.div
                key="question"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={copyQuestion}
                      className="p-1.5 rounded-lg hover:bg-[var(--control-bg)] transition-colors"
                      aria-label="Kopiuj pytanie"
                    >
                      {copied ? (
                        <svg className="w-4 h-4 text-[var(--success)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {isLearned && (
                    <span className="bg-[var(--success)] text-white text-caption font-medium px-2 py-0.5 rounded-full">
                      Nauczone
                    </span>
                  )}
                </div>

                <div className="flex-1 flex items-center justify-center">
                  <p className="text-headline text-[var(--foreground)] font-medium leading-relaxed text-center px-4">
                    {item.question}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2">
                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {item.tags.slice(0, 4).map(tag => (
                        <span
                          key={tag.id}
                          className="text-caption bg-[var(--accent)]/10 text-[var(--accent)] px-2 py-1 rounded-full"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                  {hasAnswer && (
                    <p className="text-caption text-[var(--foreground-tertiary)]">
                      Dotknij, aby zobaczyć odpowiedź
                    </p>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="answer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
                className="flex-1 flex flex-col min-h-0"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {instructorNames && (
                      <span className="text-caption text-[var(--foreground-secondary)]">
                        {instructorNames}
                      </span>
                    )}
                    <span className="bg-[var(--accent)]/10 text-[var(--accent)] text-caption px-2 py-0.5 rounded-full">
                      {item.category.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={copyQuestion}
                      className="p-1.5 rounded-lg hover:bg-[var(--control-bg)] transition-colors"
                      aria-label="Kopiuj pytanie"
                    >
                      {copied ? (
                        <svg className="w-4 h-4 text-[var(--success)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      )}
                    </button>
                    {isLearned && (
                      <span className="bg-[var(--success)] text-white text-caption font-medium px-2 py-0.5 rounded-full">
                        Nauczone
                      </span>
                    )}
                  </div>
                </div>

                <div className="mb-3 pb-3 border-b border-[var(--separator)]">
                  <p className="text-subhead text-[var(--foreground)] font-medium leading-relaxed">
                    {item.question}
                  </p>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto">
                  <div className="p-3 bg-[var(--background-tertiary)] rounded-lg markdown-content">
                    <Markdown remarkPlugins={[remarkGfm]}>
                      {item.aiAnswer || item.answer || ''}
                    </Markdown>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {showHints && (
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--separator)]">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onSwipeLeft()
                }}
                className="flex items-center gap-1.5 text-caption text-[var(--foreground-tertiary)] hover:text-[var(--danger)] transition-colors px-2 py-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                <span>Powtórz</span>
              </button>
              <span className="text-caption text-[var(--foreground-tertiary)]">lub przesuń</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onSwipeRight()
                }}
                className="flex items-center gap-1.5 text-caption text-[var(--foreground-tertiary)] hover:text-[var(--success)] transition-colors px-2 py-1"
              >
                <span>Umiem</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
