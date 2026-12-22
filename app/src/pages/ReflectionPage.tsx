import { useState } from 'react'
import { classifyMisuseConcerns } from '@/lib/api'
import type { DomainBranch, Mode, ReflectionState } from '@/types/assessment'
import misuseCategories from '@/data/taxonomies/misuse_categories.json'

const REFLECTION_PROMPTS: Record<string, { domain: string; prompt: string }[]> = {
  biological: [
    {
      domain: 'Biological research',
      prompt: 'Imagine your research is completely successful. A non-specialist reads your published paper. What is the most harmful thing they could do with the knowledge and methods you have described?',
    },
  ],
  synbio: [
    {
      domain: 'Synthetic biology',
      prompt: 'Consider the genetic constructs and synthesis methods in your work. If someone with basic molecular biology training replicated your approach, what is the most dangerous outcome — intentionally or accidentally?',
    },
  ],
  chemical: [
    {
      domain: 'Chemical research',
      prompt: 'Consider the full synthesis route you are developing. If someone with basic chemistry training followed your published methods, what is the most dangerous product they could make — intentionally or accidentally?',
    },
  ],
  technology: [
    {
      domain: 'Technology research',
      prompt: 'Consider your technology in the hands of an actor with harmful intent. What is the worst realistic misuse scenario? What would they need beyond your published work to carry it out?',
    },
  ],
  'info-hazard': [
    {
      domain: 'Information hazard',
      prompt: 'If your complete methodology and results were made freely available online, who might use them in ways you did not intend? What would be the consequences?',
    },
  ],
}

const GENERAL_PROMPT = {
  domain: 'General',
  prompt: 'Beyond deliberate misuse, could your research cause accidental harm — through environmental release, unintended consequences of application, or misunderstanding of your findings?',
}

const MISUSE_BY_ID = new Map(misuseCategories.map(c => [c.id, c]))
const MISUSE_IDS = misuseCategories.map(c => c.id)

const RISK_LABELS: Record<string, string> = {
  low: 'Low',
  moderate: 'Moderate',
  significant: 'Significant',
}

interface ReflectionPageProps {
  activeBranches: DomainBranch[]
  mode: Mode
  reflection: ReflectionState
  onUpdate: (patch: Partial<ReflectionState>) => void
  onSetMode: (mode: Mode) => void
  onNavigatePrivacy: () => void
  onNext: () => void
  onBack: () => void
}

export function ReflectionPage({
  activeBranches,
  mode,
  reflection,
  onUpdate,
  onSetMode,
  onNavigatePrivacy,
  onNext,
  onBack,
}: ReflectionPageProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Gather prompts for active branches, without repeats
  const seen = new Set<string>()
  const prompts = activeBranches
    .flatMap(b => REFLECTION_PROMPTS[b] || [])
    .concat(GENERAL_PROMPT)
    .filter(p => {
      if (seen.has(p.prompt)) return false
      seen.add(p.prompt)
      return true
    })

  const { reflected, notes, misuseText, misuseAnalysis } = reflection
  const remaining = prompts.filter(p => !reflected[p.prompt]).length
  const allReflected = remaining === 0
  const aiAssisted = mode !== 'naive'

  const handleCheck = async () => {
    if (!misuseText.trim() || loading) return
    setLoading(true)
    setError('')
    try {
      const analysis = await classifyMisuseConcerns(misuseText, MISUSE_IDS)
      onUpdate({ misuseAnalysis: analysis })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The check could not be completed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="min-h-screen flex flex-col items-center px-6 pt-20 pb-16">
      <div className="max-w-[720px] w-full">
        <h1 className="font-[family-name:var(--font-display)] text-3xl mb-3">
          Misuse Reflection
        </h1>
        <p className="text-[var(--color-ink-muted)] mb-8">
          Take a moment to seriously consider each prompt below. These are the heart of the assessment —
          they ask you to think like someone who might want to misuse your work.
        </p>

        {prompts.map((prompt, i) => {
          const key = prompt.prompt
          const noteId = `reflection-note-${i}`
          return (
            <div key={key} className="bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-xl p-5 mb-4">
              <div className="text-xs font-semibold tracking-wider uppercase text-[var(--color-ink-light)] mb-3">
                {prompt.domain}
              </div>
              <p className="text-[0.95rem] leading-relaxed mb-4 italic text-[var(--color-ink)]">
                "{prompt.prompt}"
              </p>
              <label htmlFor={noteId} className="block text-sm font-medium mb-1">
                Your notes (optional, for your own reference; they stay in your browser)
              </label>
              <textarea
                id={noteId}
                value={notes[key] ?? ''}
                onChange={e => onUpdate({ notes: { ...notes, [key]: e.target.value } })}
                className="w-full p-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-warm)] text-sm leading-relaxed min-h-[60px] resize-y focus:outline-none focus:border-[var(--color-accent)] transition-colors mb-3"
              />
              <button
                role="checkbox"
                aria-checked={!!reflected[key]}
                onClick={() => onUpdate({ reflected: { ...reflected, [key]: !reflected[key] } })}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-1 ${
                  reflected[key]
                    ? 'bg-[var(--color-tier-low-bg)] text-[var(--color-ink)] border border-[var(--color-tier-low)]'
                    : 'bg-[var(--color-surface-warm)] text-[var(--color-ink-muted)] border border-[var(--color-border-strong)]'
                }`}
              >
                {reflected[key] ? '✓ I have reflected on this' : 'I have reflected on this'}
              </button>
            </div>
          )
        })}

        {/* Optional AI check of the researcher's own concerns */}
        {aiAssisted ? (
          <div className="bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-xl p-5 mt-6 mb-8">
            <h2 className="font-[family-name:var(--font-display)] text-xl mb-2">Optional: check your concerns against known categories</h2>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed mb-4">
              Describe in your own words how your research could be misused. The tool will match what you
              write to its list of misuse categories and point out any you have not mentioned. It does not
              change your result, and you can continue without it.
            </p>
            <label htmlFor="misuse-text" className="block text-sm font-semibold mb-2">
              What potential misuse could there be if your research is successful? What concerns, if any,
              do you have about how it could be applied by others?
            </label>
            <textarea
              id="misuse-text"
              value={misuseText}
              maxLength={10000}
              onChange={e => onUpdate({ misuseText: e.target.value })}
              className="w-full p-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-warm)] text-sm leading-relaxed min-h-[150px] resize-y focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            />
            <p className="text-xs text-[var(--color-ink-muted)] mt-2 mb-4">
              Nothing is sent until you press the button. Your text then goes to this site's server and on to
              the Anthropic API to be sorted into categories. Our server does not keep it.{' '}
              <button onClick={onNavigatePrivacy} className="underline text-[var(--color-accent)] bg-transparent border-none p-0 cursor-pointer">
                How your text is handled
              </button>
            </p>
            <button
              onClick={handleCheck}
              disabled={loading || !misuseText.trim()}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                loading || !misuseText.trim()
                  ? 'bg-[var(--color-border)] text-[var(--color-ink-muted)] cursor-not-allowed'
                  : 'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]'
              }`}
            >
              {loading ? 'Checking…' : misuseAnalysis ? 'Check again' : 'Check my concerns'}
            </button>

            <div aria-live="polite">
              {loading && <p className="text-sm text-[var(--color-ink-muted)] mt-3">Checking your text. This usually takes a few seconds.</p>}
            </div>

            {error && (
              <div role="alert" className="p-4 bg-[var(--color-tier-significant-bg)] border border-[var(--color-tier-significant)] rounded-lg mt-4">
                <p className="text-sm text-[var(--color-ink)] m-0">
                  <strong>The check did not complete.</strong> {error} You can try again or continue without it.
                </p>
              </div>
            )}

            {misuseAnalysis && !loading && (
              <div className="mt-5" aria-live="polite">
                <h3 className="text-sm font-semibold mb-2">Categories your description was matched to</h3>
                {misuseAnalysis.matched.length === 0 ? (
                  <p className="text-sm text-[var(--color-ink-muted)]">
                    Your description was not matched to any of the tool's misuse categories. That is not
                    a finding that there are none: the check only reads what you wrote.
                  </p>
                ) : (
                  <ul className="list-none p-0 m-0 mb-4">
                    {misuseAnalysis.matched.map(m => (
                      <li key={m.category} className="text-sm py-2 border-b border-[var(--color-border)]">
                        <strong>{MISUSE_BY_ID.get(m.category)?.label ?? m.category}</strong>
                        <span className="text-[var(--color-ink-muted)]"> — as you describe it: {RISK_LABELS[m.riskLevel]}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {misuseAnalysis.alsoConsider.length > 0 && (
                  <>
                    <h3 className="text-sm font-semibold mb-2 mt-4">You may also want to consider</h3>
                    <ul className="list-none p-0 m-0">
                      {misuseAnalysis.alsoConsider.map(id => (
                        <li key={id} className="text-sm py-2 border-b border-[var(--color-border)]">
                          <strong>{MISUSE_BY_ID.get(id)?.label ?? id}.</strong>{' '}
                          <span className="text-[var(--color-ink-muted)]">{MISUSE_BY_ID.get(id)?.prompt}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="text-xs text-[var(--color-ink-muted)] mt-3">
                  The matching is done by an AI model and can miss things or over-read them. The wording
                  above comes from the tool's own fixed list, not from the model.
                </p>
              </div>
            )}

            <p className="text-sm text-[var(--color-ink-muted)] mt-5 mb-0">
              Prefer not to use AI?{' '}
              <button onClick={() => onSetMode('naive')} className="underline text-[var(--color-accent)] bg-transparent border-none p-0 cursor-pointer">
                Switch to standard mode
              </button>
            </p>
          </div>
        ) : (
          <div className="bg-[var(--color-accent-light)] border border-[var(--color-accent)] rounded-xl p-5 mt-6 mb-8">
            <p className="text-sm text-[var(--color-ink)] leading-relaxed mb-3">
              <strong>Want a second check?</strong> Augmented mode lets you describe your misuse concerns
              in your own words. An AI model matches them to the tool's list of misuse categories and
              points out any you have not mentioned. Your text is sent to a server only if you choose this.
            </p>
            <button
              onClick={() => onSetMode('augmented')}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] transition-colors"
            >
              Switch to augmented mode
            </button>
          </div>
        )}

        <div className="flex gap-4 flex-wrap items-center">
          <button onClick={onBack} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm hover:bg-[var(--color-surface-warm)] transition-colors">
            &larr; Back
          </button>
          <button
            onClick={onNext}
            disabled={!allReflected}
            aria-describedby={allReflected ? undefined : 'reflection-hint'}
            className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all ${
              allReflected
                ? 'bg-[var(--color-ink)] text-[var(--color-surface)] hover:-translate-y-px hover:shadow-lg'
                : 'bg-[var(--color-border)] text-[var(--color-ink-muted)] cursor-not-allowed'
            }`}
          >
            Continue to safeguards &rarr;
          </button>
          {!allReflected && (
            <p id="reflection-hint" className="text-sm text-[var(--color-ink-muted)] m-0">
              Tick &ldquo;I have reflected on this&rdquo; for {remaining === 1 ? 'the remaining prompt' : `each of the ${remaining} remaining prompts`} to continue.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
