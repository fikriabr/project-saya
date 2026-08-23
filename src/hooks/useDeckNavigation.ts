'use client'

import { useCallback, useEffect, useState } from 'react'

import { slides } from '@/data/slides'

export type DeckNavigation = {
  index: number
  direction: number
  goTo: (next: number) => void
  next: () => void
  prev: () => void
  first: () => void
  last: () => void
  isFirst: boolean
  isLast: boolean
}

const total = slides.length

function clamp(value: number) {
  return Math.max(0, Math.min(value, total - 1))
}

export function useDeckNavigation(enabled = true): DeckNavigation {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  const goTo = useCallback((next: number) => {
    setIndex((current) => {
      const target = clamp(next)
      setDirection(target >= current ? 1 : -1)
      return target
    })
  }, [])

  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const prev = useCallback(() => goTo(index - 1), [goTo, index])
  const first = useCallback(() => goTo(0), [goTo])
  const last = useCallback(() => goTo(total - 1), [goTo])

  // Deep link support: /#git-push opens straight on that slide.
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace('#', '')
      if (!id) return
      const found = slides.findIndex((slide) => slide.id === id)
      if (found >= 0) goTo(found)
    }

    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [goTo])

  useEffect(() => {
    const id = slides[index]?.id
    if (!id) return
    if (window.location.hash.replace('#', '') === id) return
    window.history.replaceState(null, '', `#${id}`)
  }, [index])

  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Enter':
          event.preventDefault()
          next()
          break
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          event.preventDefault()
          prev()
          break
        case 'Home':
          event.preventDefault()
          first()
          break
        case 'End':
          event.preventDefault()
          last()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled, next, prev, first, last])

  return {
    index,
    direction,
    goTo,
    next,
    prev,
    first,
    last,
    isFirst: index === 0,
    isLast: index === total - 1,
  }
}
