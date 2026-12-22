import type { ReactNode } from 'react'

/**
 * Small building blocks shared by every page, so that headings, notes, links
 * and form controls look and behave the same everywhere.
 */

/** The page's main heading. It takes keyboard focus when the page changes. */
export function PageHeading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h1 tabIndex={-1} className={`page-title ${className}`}>
      {children}
    </h1>
  )
}

/** A short note set apart from the text: a small capitals label, then the note. */
export function Notice({
  label = 'Note',
  attention = false,
  role,
  className = '',
  children,
}: {
  label?: string
  /** For something the researcher needs to act on (a problem, a missing answer) */
  attention?: boolean
  role?: 'alert' | 'status'
  className?: string
  children: ReactNode
}) {
  return (
    <div role={role} tabIndex={role === 'alert' ? -1 : undefined} className={`panel ${attention ? 'panel-attention' : ''} ${className}`}>
      <p className={`tag mb-1 ${attention ? 'text-[var(--color-on-attention)]' : ''}`}>{label}</p>
      <div className={`text-sm leading-relaxed ${attention ? '' : 'text-[var(--color-ink-muted)]'}`}>{children}</div>
    </div>
  )
}

/** A link to another site. Opens in a new tab so the assessment is not lost. */
export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`link ${className}`}>
      {children}
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  )
}

/** One row of a tick-list: a real checkbox with its label. */
export function CheckRow({
  id,
  checked,
  onChange,
  children,
  className = '',
}: {
  id?: string
  checked: boolean
  onChange: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`option option-row ${className}`}>
      <input id={id} type="checkbox" className="check-input" checked={checked} onChange={onChange} />
      <span className="min-w-0">{children}</span>
    </label>
  )
}

/** One choice in a single-answer question: a real radio button with its label. */
export function RadioPill({
  name,
  value,
  checked,
  onChange,
  children,
  className = '',
}: {
  name: string
  value: string
  checked: boolean
  onChange: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`option option-pill text-sm font-medium ${className}`}>
      <input type="radio" className="radio-input" name={name} value={value} checked={checked} onChange={onChange} />
      <span className="min-w-0">{children}</span>
    </label>
  )
}

/** Help text that may contain web addresses: each address becomes a link. */
export function HelpText({ text, linkLabel }: { text: string; linkLabel?: (url: string) => string }) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s)]+)/).map((part, i) =>
        /^https?:\/\//.test(part) ? (
          <ExternalLink key={i} href={part} className="break-all">
            {linkLabel ? linkLabel(part) : part}
          </ExternalLink>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}
