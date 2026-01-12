'use client'

import { motion } from 'framer-motion'

interface Option<T extends string> {
  value: T
  label: string
  count?: number
}

interface Props<T extends string> {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

export default function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  const selectedIndex = options.findIndex(opt => opt.value === value)

  return (
    <div className="relative flex p-1 control-bg">
      <motion.div
        className="absolute top-1 bottom-1 bg-[var(--background-secondary)] rounded-[8px] shadow-sm"
        initial={false}
        animate={{
          left: `calc(${(selectedIndex / options.length) * 100}% + 4px)`,
          width: `calc(${100 / options.length}% - 8px)`,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 30,
        }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`relative flex-1 py-2 px-2 text-subhead font-medium transition-colors duration-200 z-10 ${
            value === option.value
              ? 'text-[var(--foreground)]'
              : 'text-[var(--foreground-secondary)]'
          }`}
        >
          <span>{option.label}</span>
          {option.count !== undefined && (
            <span className={`ml-2 text-caption ${
              value === option.value
                ? 'text-[var(--foreground-secondary)]'
                : 'text-[var(--foreground-tertiary)]'
            }`}>
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
