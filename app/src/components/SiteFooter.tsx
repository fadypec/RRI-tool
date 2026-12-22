interface SiteFooterProps {
  onNavigate: (page: 'about' | 'privacy') => void
}

/** Shown under every page: who the tool belongs to, and the way to About and Privacy. */
export function SiteFooter({ onNavigate }: SiteFooterProps) {
  return (
    <footer className="border-t border-[var(--color-border)] no-print">
      <div className="max-w-[960px] mx-auto px-4 sm:px-5 py-6 text-sm text-[var(--color-ink-muted)]">
        <p className="tag tag-quiet text-[var(--color-ink)] m-0">A project of the Centre for Long-Term Resilience</p>
        <p className="mt-2 mb-0">
          This is an independent tool developed by the Centre for Long-Term Resilience.
          It is <strong className="text-[var(--color-ink)]">not endorsed by UKRI</strong> or any other funding body.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-3 p-0 list-none">
          <li>
            <button onClick={() => onNavigate('about')} className="link">About</button>
          </li>
          <li>
            <button onClick={() => onNavigate('privacy')} className="link">Privacy</button>
          </li>
        </ul>
      </div>
    </footer>
  )
}
