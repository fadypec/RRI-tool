import type { Mode } from '@/types/assessment'
import { Notice, PageHeading } from '@/components/ui'

interface WelcomePageProps {
  mode: Mode
  onSetMode: (mode: Mode) => void
  onNext: () => void
  onNavigatePrivacy: () => void
}

const MODES: { id: Mode; tag: string; title: string; description: string }[] = [
  {
    id: 'naive',
    tag: 'Default',
    title: 'Standard',
    description: 'Guided questionnaire only. Your research content never leaves your machine. No AI is used.',
  },
  {
    id: 'augmented',
    tag: 'AI-Assisted',
    title: 'Augmented',
    description:
      'The same questionnaire, plus an optional AI check of your own misuse concerns. Text you choose to submit is sent to Anthropic for that check; our server does not keep it.',
  },
  {
    id: 'express',
    tag: 'Fastest',
    title: 'Express',
    description: 'Paste your research description. AI auto-classifies and routes the assessment. You review and confirm.',
  },
]

export function WelcomePage({ mode, onSetMode, onNext, onNavigatePrivacy }: WelcomePageProps) {
  return (
    <section className="page">
      <PageHeading className="text-[clamp(2.25rem,8vw,3.25rem)] mb-6">
        Structured reflection on{' '}
        <em className="italic whitespace-nowrap text-[var(--color-headline-accent)]">dual-use</em> risk for grant applications
      </PageHeading>

      <p className="text-lg leading-relaxed text-[var(--color-ink-muted)] mb-8">
        This tool helps you think through the security and dual-use implications of your research.
        It surfaces considerations you might not have encountered and helps you articulate them
        in your grant application.
      </p>

      <Notice>
        <p>
          This is an independent tool developed by the Centre for Long-Term Resilience.
          It is <strong className="text-[var(--color-ink)]">not endorsed by UKRI</strong> or any other funding body.
          It is a reflection aid, not a compliance check, and does not replace institutional review.
        </p>
        <p className="mt-2">
          <strong className="text-[var(--color-ink)]">Nothing you enter is stored on our servers.</strong>{' '}
          Your assessment results exist only in your browser session.
        </p>
      </Notice>

      <hr className="rule my-10" />

      <fieldset>
        <legend className="mb-2">
          <h2 className="section-title">Choose your mode</h2>
        </legend>
        <p className="text-[var(--color-ink-muted)] mb-6">
          You can change mode later by coming back to this page.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
          {MODES.map(m => (
            <label key={m.id} className="option option-pill flex-col gap-2 p-4">
              <span className="flex items-center gap-2.5">
                <input
                  type="radio"
                  className="radio-input mt-0"
                  name="mode"
                  value={m.id}
                  checked={mode === m.id}
                  onChange={() => onSetMode(m.id)}
                  aria-labelledby={`mode-${m.id}-title`}
                  aria-describedby={`mode-${m.id}-tag mode-${m.id}-description`}
                />
                <span id={`mode-${m.id}-title`} className="font-display text-xl">{m.title}</span>
              </span>
              <span id={`mode-${m.id}-tag`} className="tag">{m.tag}</span>
              <span id={`mode-${m.id}-description`} className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {m.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="text-sm mt-4 mb-10">
        <button onClick={onNavigatePrivacy} className="link">Privacy details for each mode</button>
      </p>

      <button onClick={onNext} className="btn btn-primary">
        Begin assessment
      </button>
    </section>
  )
}
