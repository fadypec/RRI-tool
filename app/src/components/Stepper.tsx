import { useEffect, useRef, useState } from 'react'
import type { Step, Theme } from '@/types/assessment'
import { STEP_LABELS, SITE_NAME } from '@/lib/steps'

interface StepperProps {
  steps: Step[]
  currentStepIndex: number
  theme: Theme
  onToggleTheme: () => void
  onNavigate: (page: 'about' | 'privacy' | null) => void
}

/**
 * The site header: the CLTR logo and tool name, the menu, and the progress
 * through the seven steps. The progress list shows where the researcher is; it
 * is not a set of links, so it is an ordered list and not a navigation region.
 */
export function Stepper({ steps, currentStepIndex, theme, onToggleTheme, onNavigate }: StepperProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const menuItem = 'block w-full text-left px-3 py-2.5 text-sm font-medium rounded-[5px] hover:bg-[var(--color-surface-warm)]'

  return (
    <header className="border-b border-[var(--color-border)] no-print">
      <a href="#main" className="skip-link">Skip to main content</a>

      <div className="max-w-[960px] mx-auto flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3">
        <a
          href="https://www.longtermresilience.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
        >
          {/* The logo file is used as supplied: navy on the light theme, cream on navy. */}
          <img
            src={theme === 'dark' ? '/brand/cltr-logo-cream.svg' : '/brand/cltr-logo-navy.svg'}
            alt="The Centre for Long-Term Resilience"
            width={134}
            height={32}
            className="block h-7 sm:h-8 w-auto"
          />
          <span className="sr-only"> (opens in new tab)</span>
        </a>
        <span className="tag tag-quiet text-[var(--color-ink)] pl-3 sm:pl-4 border-l border-[var(--color-border)] whitespace-nowrap">
          {SITE_NAME}
        </span>

        <div className="relative ml-auto shrink-0">
          <button
            ref={menuButtonRef}
            onClick={() => setMenuOpen(!menuOpen)}
            className="btn btn-secondary btn-small !px-2.5 sm:!px-3.5"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            Menu
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div
                id="site-menu"
                className="absolute top-[calc(100%+8px)] right-0 z-20 bg-[var(--color-surface-card)] border border-[var(--color-border-strong)] rounded-[5px] p-1 min-w-[220px]"
              >
                <button onClick={() => { onNavigate('about'); setMenuOpen(false) }} className={menuItem}>
                  About this tool
                </button>
                <button onClick={() => { onNavigate('privacy'); setMenuOpen(false) }} className={menuItem}>
                  Privacy
                </button>
                <hr className="rule mx-2 my-1" />
                <button onClick={() => { onToggleTheme(); setMenuOpen(false); menuButtonRef.current?.focus() }} className={menuItem}>
                  {theme === 'light' ? 'Switch to night mode' : 'Switch to day mode'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="max-w-[960px] mx-auto px-4 sm:px-5 pb-3">
        <p className="tag tag-quiet m-0">
          Step {currentStepIndex + 1} of {steps.length}:{' '}
          <span className="text-[var(--color-ink)]">{STEP_LABELS[steps[currentStepIndex]]}</span>
        </p>

        <ol aria-label="Assessment progress" className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 p-0 list-none">
          {steps.map((step, i) => {
            const done = i < currentStepIndex
            const current = i === currentStepIndex
            return (
              <li
                key={step}
                aria-current={current ? 'step' : undefined}
                className={`flex items-center gap-1.5 text-sm ${
                  current ? 'font-semibold text-[var(--color-ink)]' : 'text-[var(--color-ink-muted)]'
                }`}
              >
                {/* The marker shows the state by shape as well as colour: a tick, a filled number, or an outlined number. */}
                <span
                  aria-hidden="true"
                  className={`grid place-items-center w-6 h-6 rounded-full border text-xs font-semibold shrink-0 ${
                    current
                      ? 'bg-[var(--color-ink)] border-[var(--color-ink)] text-[var(--color-surface)]'
                      : 'border-[var(--color-border-strong)]'
                  }`}
                >
                  {done ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={`sr-only md:not-sr-only ${current ? 'md:underline md:underline-offset-4' : ''}`}>
                  {STEP_LABELS[step]}
                </span>
                <span className="sr-only">{done ? ' (completed)' : current ? ' (current step)' : ' (not started)'}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </header>
  )
}
