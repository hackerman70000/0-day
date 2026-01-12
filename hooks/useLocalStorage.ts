'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

type SetValue<T> = T | ((prev: T) => T)

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: SetValue<T>) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const storedValueRef = useRef(storedValue)
  storedValueRef.current = storedValue

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        const parsed = JSON.parse(item)
        setStoredValue(parsed)
        storedValueRef.current = parsed
      }
    } catch (error) {
      console.error(error)
    }
  }, [key])

  const setValue = useCallback((value: SetValue<T>) => {
    try {
      const newValue = typeof value === 'function'
        ? (value as (prev: T) => T)(storedValueRef.current)
        : value
      setStoredValue(newValue)
      storedValueRef.current = newValue
      window.localStorage.setItem(key, JSON.stringify(newValue))
    } catch (error) {
      console.error(error)
    }
  }, [key])

  return [storedValue, setValue]
}
