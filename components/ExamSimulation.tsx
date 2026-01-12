'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Question } from '@/types'

interface Props {
  questions: Question[]
}

function shuffleAndPick<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export default function ExamSimulation({ questions }: Props) {
  const [examQuestions, setExamQuestions] = useState<Question[]>(() =>
    shuffleAndPick(questions, 3)
  )
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)
  const [revealedAnswerIndex, setRevealedAnswerIndex] = useState<number | null>(null)

  const drawNewQuestions = useCallback(() => {
    setExamQuestions(shuffleAndPick(questions, 3))
    setExpandedIndex(null)
    setRevealedAnswerIndex(null)
  }, [questions])

  const toggleExpand = useCallback((index: number) => {
    if (expandedIndex === index) {
      setExpandedIndex(null)
      setRevealedAnswerIndex(null)
    } else {
      setExpandedIndex(index)
      setRevealedAnswerIndex(null)
    }
  }, [expandedIndex])

  const toggleAnswer = useCallback((index: number) => {
    setRevealedAnswerIndex(prev => prev === index ? null : index)
  }, [])

  const copyQuestion = async (e: React.MouseEvent, text: string) => {
    e.stopPropagation()
    await navigator.clipboard.writeText(text)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-title-3 text-[var(--foreground)] font-semibold">
          Symulacja egzaminu
        </h2>
        <button
          onClick={drawNewQuestions}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--control-bg)] text-[var(--foreground)] text-subhead font-medium hover:bg-[var(--background-tertiary)] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Nowy zestaw
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {examQuestions.map((question, index) => {
          const isExpanded = expandedIndex === index
          const isAnswerRevealed = revealedAnswerIndex === index

          return (
            <motion.div
              key={`${question.id}-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              className="card-apple overflow-hidden"
            >
              {!isExpanded ? (
                <button
                  onClick={() => toggleExpand(index)}
                  className="w-full p-4 flex items-center gap-3 text-left hover:bg-[var(--background-tertiary)] transition-colors"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--accent)] text-white text-caption font-medium flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="text-subhead text-[var(--foreground-secondary)]">
                    Pokaż pytanie {index + 1}
                  </span>
                </button>
              ) : (
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--accent)] text-white text-caption font-medium flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => copyQuestion(e, question.question)}
                        className="p-1.5 rounded-lg hover:bg-[var(--control-bg)] transition-colors"
                        aria-label="Kopiuj pytanie"
                      >
                        <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <span className="bg-[var(--accent)]/10 text-[var(--accent)] text-caption px-2 py-0.5 rounded-full">
                        {question.category.name}
                      </span>
                      <button
                        onClick={() => toggleExpand(index)}
                        className="p-1.5 rounded-lg hover:bg-[var(--control-bg)] transition-colors"
                        aria-label="Zwiń pytanie"
                      >
                        <svg className="w-4 h-4 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div
                    onClick={() => toggleAnswer(index)}
                    className="cursor-pointer"
                  >
                    <p className="text-body text-[var(--foreground)] font-medium leading-relaxed mb-3">
                      {question.question}
                    </p>

                    {question.instructors.length > 0 && (
                      <p className="text-caption text-[var(--foreground-secondary)] mb-3">
                        {question.instructors.map(i => `${i.title} ${i.firstName} ${i.lastName}`).join(', ')}
                      </p>
                    )}

                    {!isAnswerRevealed && (
                      <p className="text-caption text-[var(--foreground-tertiary)]">
                        Kliknij, aby zobaczyć odpowiedź
                      </p>
                    )}
                  </div>

                  <AnimatePresence>
                    {isAnswerRevealed && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="mt-3 p-3 bg-[var(--background-tertiary)] rounded-lg markdown-content">
                          <Markdown remarkPlugins={[remarkGfm]}>
                            {question.aiAnswer || question.answer || 'Brak odpowiedzi'}
                          </Markdown>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
