import { useState, useCallback } from 'react'
import { useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { SWIPE_CONFIG } from '@/types'

export function useSwipeCard(onSwipeLeft: () => void, onSwipeRight: () => void) {
  const [exitX, setExitX] = useState(0)
  const x = useMotionValue(0)

  const rotate = useTransform(
    x,
    SWIPE_CONFIG.DRAG_RANGE,
    SWIPE_CONFIG.ROTATION_RANGE
  )
  const scale = useTransform(
    x,
    [-SWIPE_CONFIG.DRAG_RANGE[1], 0, SWIPE_CONFIG.DRAG_RANGE[1]],
    SWIPE_CONFIG.SCALE_RANGE
  )
  const leftOverlayOpacity = useTransform(x, [-SWIPE_CONFIG.OVERLAY_RANGE, 0], [1, 0])
  const rightOverlayOpacity = useTransform(x, [0, SWIPE_CONFIG.OVERLAY_RANGE], [0, 1])

  const handleDragEnd = useCallback((_: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_CONFIG.THRESHOLD) {
      setExitX(SWIPE_CONFIG.EXIT_DISTANCE)
      setTimeout(onSwipeRight, 200)
    } else if (info.offset.x < -SWIPE_CONFIG.THRESHOLD) {
      setExitX(-SWIPE_CONFIG.EXIT_DISTANCE)
      setTimeout(onSwipeLeft, 200)
    }
  }, [onSwipeLeft, onSwipeRight])

  return {
    x,
    rotate,
    scale,
    exitX,
    leftOverlayOpacity,
    rightOverlayOpacity,
    handleDragEnd
  }
}
