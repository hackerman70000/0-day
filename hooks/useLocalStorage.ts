'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

type SetValue<T> = T | ((prev: T) => T)

function isValidData<T>(data: unknown, initialValue: T): data is T {
  if (data === null || data === undefined) return false
  if (typeof initialValue === 'object' && initialValue !== null) {
    if (Array.isArray(initialValue)) {
      return Array.isArray(data)
    }
    return typeof data === 'object' && !Array.isArray(data)
  }
  return typeof data === typeof initialValue
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: SetValue<T>) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const storedValueRef = useRef(storedValue)
  const isInitialized = useRef(false)
  const initialValueRef = useRef(initialValue)

  useEffect(() => {
    if (isInitialized.current) return
    isInitialized.current = true

    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        const parsed = JSON.parse(item)
        if (isValidData(parsed, initialValueRef.current)) {
          setStoredValue(parsed)
          storedValueRef.current = parsed
        }
      }
    } catch {
      // localStorage unavailable or invalid data
    }
  }, [key])

  useEffect(() => {
    storedValueRef.current = storedValue
  }, [storedValue])

  const setValue = useCallback((value: SetValue<T>) => {
    try {
      const newValue = typeof value === 'function'
        ? (value as (prev: T) => T)(storedValueRef.current)
        : value
      setStoredValue(newValue)
      storedValueRef.current = newValue
      window.localStorage.setItem(key, JSON.stringify(newValue))
    } catch (error) {
      console.error('useLocalStorage error:', error)
    }
  }, [key])

  return [storedValue, setValue]
}
