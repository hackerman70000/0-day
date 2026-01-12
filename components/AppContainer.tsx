'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import FlashcardApp from '@/components/FlashcardApp'
import ExamSimulation from '@/components/ExamSimulation'
import type { Question, Instructor, Category, Tag } from '@/types'

interface Props {
  questions: Question[]
  instructors: Instructor[]
  categories: Category[]
  tags: Tag[]
}

type Mode = 'flashcards' | 'exam'

export default function AppContainer({ questions, instructors, categories, tags }: Props) {
  const [mode, setMode] = useState<Mode>('flashcards')

  return (
    <div className="h-screen flex">
      <aside className="hidden md:flex flex-col w-48 flex-shrink-0 p-4">
        <nav className="flex flex-col gap-1 mt-2">
          <button
            onClick={() => setMode('flashcards')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-subhead transition-all text-left ${
              mode === 'flashcards'
                ? 'text-[var(--foreground)] font-medium'
                : 'text-[var(--foreground-tertiary)] hover:text-[var(--foreground-secondary)]'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L12 12.75l-5.571-3m11.142 0l4.179 2.25L12 17.25l-9.75-5.25 4.179-2.25m11.142 0l4.179 2.25L12 21.75l-9.75-5.25 4.179-2.25" />
            </svg>
            Fiszki
          </button>
          <button
            onClick={() => setMode('exam')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-subhead transition-all text-left ${
              mode === 'exam'
                ? 'text-[var(--foreground)] font-medium'
                : 'text-[var(--foreground-tertiary)] hover:text-[var(--foreground-secondary)]'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
            </svg>
            Egzamin
          </button>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="md:hidden flex-shrink-0 p-2">
          <div className="flex bg-[var(--control-bg)] rounded-lg p-1">
            <button
              onClick={() => setMode('flashcards')}
              className={`flex-1 py-2 px-4 rounded-md text-subhead font-medium transition-all ${
                mode === 'flashcards'
                  ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                  : 'text-[var(--foreground-secondary)]'
              }`}
            >
              Fiszki
            </button>
            <button
              onClick={() => setMode('exam')}
              className={`flex-1 py-2 px-4 rounded-md text-subhead font-medium transition-all ${
                mode === 'exam'
                  ? 'bg-white dark:bg-[var(--background-secondary)] text-[var(--foreground)] shadow-sm'
                  : 'text-[var(--foreground-secondary)]'
              }`}
            >
              Egzamin
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0">
          {mode === 'flashcards' ? (
            <FlashcardApp
              initialQuestions={questions}
              instructors={instructors}
              categories={categories}
              tags={tags}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full p-2 md:p-4"
            >
              <div className="max-w-2xl mx-auto h-full">
                <ExamSimulation questions={questions} />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
