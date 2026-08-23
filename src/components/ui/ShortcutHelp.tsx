'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'

const shortcuts: Array<{ keys: string[]; label: string }> = [
  { keys: ['→', 'Space'], label: 'Slide berikutnya' },
  { keys: ['←'], label: 'Slide sebelumnya' },
  { keys: ['Home'], label: 'Ke slide pertama' },
  { keys: ['End'], label: 'Ke slide terakhir' },
  { keys: ['G'], label: 'Buka daftar semua slide' },
  { keys: ['F'], label: 'Mode layar penuh' },
  { keys: ['?'], label: 'Tampilkan bantuan ini' },
  { keys: ['Esc'], label: 'Tutup panel yang terbuka' },
]

export function ShortcutHelp({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            aria-label="Tutup bantuan"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-ink-950/85 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Daftar shortcut keyboard"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-ink-900/95 p-6 shadow-2xl"
          >
            <h2 className="text-base font-semibold text-white">
              Shortcut keyboard
            </h2>
            <p className="mt-1 text-xs text-mist-400">
              Deck ini dirancang untuk dijalankan tanpa mouse.
            </p>

            <dl className="mt-5 space-y-2.5">
              {shortcuts.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4"
                >
                  <dt className="text-[13px] text-mist-300">{item.label}</dt>
                  <dd className="flex shrink-0 gap-1.5">
                    {item.keys.map((key) => (
                      <kbd
                        key={key}
                        className="rounded-md border border-white/12 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-mist-200"
                      >
                        {key}
                      </kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-lg border border-white/12 py-2 text-xs font-medium text-mist-200 transition hover:border-white/28 hover:text-white"
            >
              Mengerti
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
