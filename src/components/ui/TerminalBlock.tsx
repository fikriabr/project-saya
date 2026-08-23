'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { TerminalLine } from '@/data/slides'

function CopyIcon({ copied }: { copied: boolean }) {
  return copied ? (
    <svg viewBox="0 0 20 20" className="size-3.5" fill="none" aria-hidden="true">
      <path
        d="M4 10.5 8 14.5 16 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" className="size-3.5" fill="none" aria-hidden="true">
      <rect
        x="7"
        y="7"
        width="9"
        height="9"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M13 4.5H6A1.5 1.5 0 0 0 4.5 6v7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function TerminalBlock({
  title,
  lines,
}: {
  title: string
  lines: TerminalLine[]
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const copyAll = useCallback(async () => {
    const text = lines
      .filter((line) => line.kind === 'cmd')
      .map((line) => line.text)
      .join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }, [lines])

  const commandCount = lines.filter((line) => line.kind === 'cmd').length

  return (
    <figure className="overflow-hidden rounded-xl border border-white/8 bg-ink-900/80 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-sm">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/8 bg-white/[0.03] px-3 py-2">
        <span className="flex items-center gap-2">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-[#ff6058]/80" />
            <span className="size-2 rounded-full bg-[#ffbd2e]/80" />
            <span className="size-2 rounded-full bg-[#28ca42]/80" />
          </span>
          <span className="text-[11px] font-medium tracking-wide text-mist-400 uppercase">
            {title}
          </span>
        </span>

        <button
          type="button"
          onClick={copyAll}
          className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 text-[11px] font-medium text-mist-300 transition hover:border-white/25 hover:text-white"
          aria-label={
            copied
              ? 'Perintah tersalin ke clipboard'
              : `Salin ${commandCount} perintah ke clipboard`
          }
        >
          <CopyIcon copied={copied} />
          {copied ? 'Tersalin' : 'Salin'}
        </button>
      </figcaption>

      <div className="deck-scrollbar max-h-[15.5rem] overflow-y-auto px-3 py-2.5 font-mono text-[12.5px] leading-relaxed sm:text-[13px]">
        <span aria-live="polite" className="sr-only">
          {copied ? 'Perintah tersalin.' : ''}
        </span>

        {lines.map((line, i) => {
          if (line.kind === 'comment') {
            return (
              <p key={i} className="mt-2 text-mist-400/70 first:mt-0">
                {line.text}
              </p>
            )
          }

          if (line.kind === 'out') {
            return (
              <p key={i} className="pl-4 text-mist-400/85">
                {line.text}
              </p>
            )
          }

          return (
            <p key={i} className="group flex flex-wrap items-baseline gap-x-2">
              <span className="flex items-baseline gap-2">
                <span
                  aria-hidden="true"
                  className="text-[var(--slide-accent)] select-none"
                >
                  $
                </span>
                <code className="text-mist-200">{line.text}</code>
              </span>
              {line.note ? (
                <span className="text-[11px] text-mist-400/70">— {line.note}</span>
              ) : null}
            </p>
          )
        })}
      </div>
    </figure>
  )
}
