'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'

import { slides } from '@/data/slides'

export function OverviewGrid({
  open,
  activeIndex,
  onClose,
  onSelect,
}: {
  open: boolean
  activeIndex: number
  onClose: () => void
  onSelect: (index: number) => void
}) {
  const panel = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    restoreFocus.current = document.activeElement as HTMLElement | null
    const firstButton =
      panel.current?.querySelector<HTMLButtonElement>('button')
    firstButton?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.body.style.overflow = previousOverflow
      restoreFocus.current?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Tutup daftar slide"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-ink-950/85 backdrop-blur-sm"
          />

          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Semua slide"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="deck-scrollbar relative max-h-full w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/10 bg-ink-900/95 p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Semua slide
                </h2>
                <p className="mt-0.5 text-xs text-mist-400">
                  Klik untuk lompat ke bagian mana pun.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-mist-300 transition hover:border-white/25 hover:text-white"
              >
                Tutup
                <kbd className="ml-2 rounded bg-white/8 px-1 font-mono text-[10px]">
                  Esc
                </kbd>
              </button>
            </div>

            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {slides.map((slide, i) => {
                const isActive = i === activeIndex
                return (
                  <li key={slide.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(i)
                        onClose()
                      }}
                      aria-current={isActive ? 'true' : undefined}
                      className={`group flex h-full w-full flex-col gap-1.5 rounded-xl border p-3 text-left transition ${
                        isActive
                          ? 'border-[color-mix(in_oklab,var(--slide-accent)_60%,white)] bg-white/[0.07]'
                          : 'border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]'
                      }`}
                      style={
                        isActive
                          ? ({
                              '--slide-accent': slide.accent,
                            } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: slide.accent }}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-[10px] text-mist-400 tabular-nums">
                          {slide.step
                            ? `LANGKAH ${slide.step}`
                            : String(i + 1).padStart(2, '0')}
                        </span>
                      </span>
                      <span className="text-[13px] leading-snug font-medium text-mist-200 group-hover:text-white">
                        {slide.navLabel}
                      </span>
                      <span className="line-clamp-2 text-[11px] leading-snug text-mist-400/80">
                        {slide.title}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
