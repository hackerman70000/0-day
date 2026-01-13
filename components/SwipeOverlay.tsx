'use client'

import { memo } from 'react'
import { motion, MotionValue } from 'framer-motion'

interface SwipeOverlayProps {
  leftOpacity: MotionValue<number>
  rightOpacity: MotionValue<number>
}

function SwipeOverlayComponent({ leftOpacity, rightOpacity }: SwipeOverlayProps) {
  return (
    <>
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
        style={{ opacity: leftOpacity }}
      >
        <div className="absolute left-2 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-[var(--danger)]/20 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-[var(--danger)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
        style={{ opacity: rightOpacity }}
      >
        <div className="absolute right-2 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-[var(--success)]/20 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-[var(--success)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      </motion.div>
    </>
  )
}

export default memo(SwipeOverlayComponent)
