'use client'

import { slides } from '@/data/slides'

function ChevronLeft() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
      <path
        d="M12.5 4.5 7 10l5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
      <path
        d="M7.5 4.5 13 10l-5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DeckControls({
  index,
  total,
  onPrev,
  onNext,
  onGoTo,
  onOpenOverview,
}: {
  index: number
  total: number
  onPrev: () => void
  onNext: () => void
  onGoTo: (next: number) => void
  onOpenOverview: () => void
}) {
  const progress = ((index + 1) / total) * 100

  return (
    <div className="border-t border-white/8 bg-ink-950/70 backdrop-blur-md">
      {/* progress rail */}
      <div className="h-0.5 w-full bg-white/8">
        <div
          className="h-full bg-[var(--slide-accent)] transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-mist-400 tabular-nums">
            {String(index + 1).padStart(2, '0')}
            <span className="text-mist-400/50"> / {String(total).padStart(2, '0')}</span>
          </span>

          <button
            type="button"
            onClick={onOpenOverview}
            className="hidden rounded-md border border-white/10 px-2.5 py-1 text-[11px] font-medium text-mist-300 transition hover:border-white/25 hover:text-white sm:block"
          >
            Semua slide
            <kbd className="ml-2 rounded bg-white/8 px-1 font-mono text-[10px]">G</kbd>
          </button>
        </div>

        {/* dot navigation */}
        <nav aria-label="Navigasi slide" className="hidden flex-1 justify-center md:flex">
          <ul className="flex items-center gap-1.5">
            {slides.map((slide, i) => {
              const isActive = i === index
              return (
                <li key={slide.id}>
                  <button
                    type="button"
                    onClick={() => onGoTo(i)}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`Slide ${i + 1}: ${slide.navLabel}`}
                    title={`${i + 1}. ${slide.navLabel}`}
                    className={
                      isActive
                        ? 'h-1.5 w-7 rounded-full bg-[var(--slide-accent)] transition-all'
                        : 'h-1.5 w-1.5 rounded-full bg-white/20 transition-all hover:w-4 hover:bg-white/45'
                    }
                  />
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={index === 0}
            className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-mist-300 transition hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft />
            <span className="hidden sm:inline">Kembali</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={index === total - 1}
            className="flex items-center gap-1 rounded-lg bg-[var(--slide-accent)] px-3.5 py-1.5 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span>{index === total - 1 ? 'Selesai' : 'Lanjut'}</span>
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  )
}
