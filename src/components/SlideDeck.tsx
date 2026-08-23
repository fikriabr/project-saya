'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'

import { slides, totalSlides } from '@/data/slides'
import { useDeckNavigation } from '@/hooks/useDeckNavigation'

import { DeckControls } from './ui/DeckControls'
import { OverviewGrid } from './ui/OverviewGrid'
import { ShortcutHelp } from './ui/ShortcutHelp'
import { TerminalBlock } from './ui/TerminalBlock'

// WebGL only exists in the browser, so the stage never renders on the server.
const SlideStage = dynamic(
  () => import('./three/SlideStage').then((mod) => mod.SlideStage),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 grid place-items-center">
        <span className="size-24 animate-pulse rounded-full bg-[var(--slide-accent)]/12 blur-2xl" />
      </div>
    ),
  },
)

export function SlideDeck() {
  const [overviewOpen, setOverviewOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const reduced = useReducedMotion()

  const modalOpen = overviewOpen || helpOpen
  const nav = useDeckNavigation(!modalOpen)
  const slide = slides[nav.index]

  const closeOverview = useCallback(() => setOverviewOpen(false), [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])

  // Panel + fullscreen shortcuts live here so they also work while a slide
  // is mid-transition.
  useEffect(() => {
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

      const key = event.key.toLowerCase()

      if (key === 'g') {
        event.preventDefault()
        setHelpOpen(false)
        setOverviewOpen((open) => !open)
      } else if (key === '?' || (event.shiftKey && key === '/')) {
        event.preventDefault()
        setOverviewOpen(false)
        setHelpOpen((open) => !open)
      } else if (key === 'f') {
        event.preventDefault()
        if (document.fullscreenElement) {
          void document.exitFullscreen()
        } else {
          void document.documentElement.requestFullscreen().catch(() => {})
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Touch swipe for phones and tablets.
  useEffect(() => {
    if (modalOpen) return
    let startX = 0
    let startY = 0
    let tracking = false

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      startX = event.touches[0].clientX
      startY = event.touches[0].clientY
      tracking = true
    }

    const onEnd = (event: TouchEvent) => {
      if (!tracking) return
      tracking = false
      const touch = event.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return
      if (dx < 0) nav.next()
      else nav.prev()
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [modalOpen, nav])

  if (!slide) return null

  const enter = reduced
    ? { opacity: 0 }
    : { opacity: 0, x: nav.direction * 26, filter: 'blur(6px)' }
  const center = reduced
    ? { opacity: 1 }
    : { opacity: 1, x: 0, filter: 'blur(0px)' }
  const leave = reduced
    ? { opacity: 0 }
    : { opacity: 0, x: nav.direction * -20, filter: 'blur(6px)' }

  return (
    <div
      className="relative flex min-h-dvh flex-col overflow-hidden"
      style={{ '--slide-accent': slide.accent } as React.CSSProperties}
    >
      {/* ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div
          className="absolute -top-1/3 left-1/2 size-[900px] -translate-x-1/2 rounded-full opacity-[0.22] blur-3xl transition-colors duration-700 motion-safe:animate-drift"
          style={{ backgroundColor: slide.accent }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.06),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
            backgroundSize: '54px 54px',
          }}
        />
      </div>

      {/* header */}
      <header className="relative z-20 border-b border-white/8 bg-ink-950/50 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span
              className="grid size-7 place-items-center rounded-lg text-[13px] font-bold text-ink-950 transition-colors duration-500"
              style={{ backgroundColor: slide.accent }}
              aria-hidden="true"
            >
              ▲
            </span>
            <div className="leading-tight">
              <p className="flex items-baseline gap-1.5 text-[13px] font-semibold text-white">
                Deploy 101
                <span className="text-[11px] font-normal text-mist-400">
                  by{' '}
                  <span
                    className="font-semibold transition-colors duration-500"
                    style={{ color: slide.accent }}
                  >
                    PindAI
                  </span>
                </span>
              </p>
              <p className="text-[11px] text-mist-400">Git → GitHub → Vercel</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOverviewOpen(true)}
              className="rounded-md border border-white/10 px-2.5 py-1 text-[11px] font-medium text-mist-300 transition hover:border-white/25 hover:text-white sm:hidden"
            >
              Slide
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Tampilkan shortcut keyboard"
              className="grid size-7 place-items-center rounded-md border border-white/10 text-[11px] font-medium text-mist-300 transition hover:border-white/25 hover:text-white"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      {/* announce slide changes to screen readers */}
      <p aria-live="polite" className="sr-only">
        Slide {nav.index + 1} dari {totalSlides}: {slide.title}
      </p>

      {/* body */}
      <div className="relative z-10 flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-stretch">
        {/* 3D stage */}
        <div className="relative order-first h-[34vh] min-h-[220px] w-full lg:order-last lg:h-auto lg:min-h-[520px] lg:z-0">
          {/* On desktop this layer is wider than the column and bleeds left, so
              wide scenes are never clipped. See `.stage-bleed` in globals.css. */}
          <div className="stage-bleed pointer-events-none absolute inset-0">
            <SlideStage
              scene={slide.scene}
              accent={slide.accent}
              playKey={slide.id}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-950 to-transparent lg:hidden"
          />

          {/* persistent credit — sits on every slide, also visible in screenshots */}
          <p
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-3 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-mist-400/70 uppercase select-none sm:right-6"
          >
            <span
              className="size-1 rounded-full transition-colors duration-500"
              style={{ backgroundColor: slide.accent }}
            />
            by PindAI
          </p>
        </div>

        {/* text column — sits above the bleeding canvas */}
        <div className="deck-scrollbar relative z-10 flex flex-1 items-center overflow-y-auto px-5 pt-2 pb-8 sm:px-8 lg:py-10 lg:pl-12 xl:pl-20">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={slide.id}
              initial={enter}
              animate={center}
              exit={leave}
              transition={{ duration: reduced ? 0.2 : 0.4, ease: 'easeOut' }}
              className="w-full max-w-2xl"
            >
              <div className="flex items-center gap-3">
                {slide.step ? (
                  <span
                    className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold text-ink-950"
                    style={{ backgroundColor: slide.accent }}
                  >
                    {slide.step}
                  </span>
                ) : null}
                <p className="font-mono text-[11px] tracking-[0.18em] text-mist-400 uppercase">
                  {slide.kicker}
                </p>
              </div>

              <h1 className="text-balance mt-3 text-[clamp(1.65rem,4.2vw,2.85rem)] leading-[1.08] font-semibold tracking-tight text-white">
                {slide.title}
              </h1>

              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mist-300 sm:text-base">
                {slide.lead}
              </p>

              {slide.points ? (
                <ul className="mt-5 space-y-2">
                  {slide.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 text-[14px] leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slide.accent }}
                      />
                      <span className="text-mist-300">{point}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {slide.terminal ? (
                <div className="mt-6">
                  <TerminalBlock
                    title={slide.terminal.title}
                    lines={slide.terminal.lines}
                  />
                </div>
              ) : null}

              {slide.tip ? (
                <aside
                  className="mt-5 flex gap-3 rounded-lg border-l-2 bg-white/[0.03] px-3.5 py-2.5 text-[13px] leading-relaxed text-mist-300"
                  style={{ borderLeftColor: slide.accent }}
                >
                  <span
                    className="font-mono text-[11px] font-bold tracking-wider uppercase"
                    style={{ color: slide.accent }}
                  >
                    Tips
                  </span>
                  <span>{slide.tip}</span>
                </aside>
              ) : null}
            </motion.article>
          </AnimatePresence>
        </div>
      </div>

      {/* footer controls */}
      <div className="relative z-20">
        <DeckControls
          index={nav.index}
          total={totalSlides}
          onPrev={nav.prev}
          onNext={nav.next}
          onGoTo={nav.goTo}
          onOpenOverview={() => setOverviewOpen(true)}
        />
      </div>

      <OverviewGrid
        open={overviewOpen}
        activeIndex={nav.index}
        onClose={closeOverview}
        onSelect={nav.goTo}
      />
      <ShortcutHelp open={helpOpen} onClose={closeHelp} />
    </div>
  )
}

export default SlideDeck
