import { useState } from 'react'
import { classifyResearch } from '@/lib/api'
import { ALL_CATEGORY_IDS } from '@/lib/questionData'
import type { ExpressState } from '@/types/assessment'
import categories from '@/data/questions/phase2_categories.json'

interface ExpressPageProps {
  express: ExpressState
  onUpdate: (patch: Partial<ExpressState>) => void
  onComplete: (selectedCategories: string[]) => void
  onUseQuestionnaire: () => void
  onNavigatePrivacy: () => void
  onBack: () => void
}

export function ExpressPage({ express, onUpdate, onComplete, onUseQuestionnaire, onNavigatePrivacy, onBack }: ExpressPageProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { text, categories: inferredCategories, reasoning } = express
  const setText = (value: string) => onUpdate({ text: value })
  const state = loading ? 'loading' : error ? 'error' : express.stage

  const handleAnalyze = async () => {
    if (!text.trim()) return
    setLoading(true)
    setError('')
    try {
      const result = await classifyResearch(text, ALL_CATEGORY_IDS)
      onUpdate({ categories: result.categories, reasoning: result.reasoning, stage: 'review' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The analysis could not be completed.')
    } finally {
      setLoading(false)
    }
  }

  const toggleCategory = (id: string) => {
    onUpdate({
      categories: inferredCategories.includes(id)
        ? inferredCategories.filter(c => c !== id)
        : [...inferredCategories, id],
    })
  }

  const handleConfirm = () => onComplete(inferredCategories)

  return (
    <section className="min-h-screen flex flex-col items-center px-6 pt-20 pb-16">
      <div className="max-w-[720px] w-full">
        <h1 className="font-[family-name:var(--font-display)] text-3xl mb-3">
          Express Assessment
        </h1>

        {state === 'input' && (
          <>
            <p className="text-[var(--color-ink-muted)] mb-6">
              Paste your research abstract, methods section, or a brief description of your work.
              The tool will identify relevant dual-use categories and route your assessment automatically.
            </p>

            <label htmlFor="express-text" className="block text-sm font-semibold mb-2">
              Your research description (what you are studying, the methods you use, the materials involved)
            </label>
            <textarea
              id="express-text"
              value={text}
              maxLength={10000}
              onChange={e => setText(e.target.value)}
              className="w-full p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-card)] text-[0.95rem] leading-relaxed min-h-[200px] resize-y focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            />

            <p className="text-xs text-[var(--color-ink-muted)] mt-2 mb-6">
              Nothing is sent until you press the button. Your text then goes to this site's server and on to
              the Anthropic API to be sorted into categories. Our server does not keep it, and Anthropic does
              not use it to train its models.{' '}
              <button onClick={onNavigatePrivacy} className="underline text-[var(--color-accent)] bg-transparent border-none p-0 cursor-pointer">
                How your text is handled
              </button>
            </p>

            <div className="flex gap-4">
              <button onClick={onBack} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm hover:bg-[var(--color-surface-warm)] transition-colors">
                &larr; Back
              </button>
              <button
                onClick={handleAnalyze}
                disabled={!text.trim()}
                className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all ${
                  text.trim()
                    ? 'bg-[var(--color-accent)] text-white hover:-translate-y-px hover:shadow-lg'
                    : 'bg-[var(--color-border)] text-[var(--color-ink-light)] cursor-not-allowed'
                }`}
              >
                Analyze research &rarr;
              </button>
            </div>
          </>
        )}

        {state === 'loading' && (
          <div role="status" className="flex flex-col items-center justify-center py-20">
            <div aria-hidden="true" className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-[var(--color-ink-muted)]">Analyzing your research description...</p>
          </div>
        )}

        {state === 'error' && (
          <>
            <div role="alert" className="p-5 bg-[var(--color-tier-significant-bg)] border border-[var(--color-tier-significant)] rounded-xl mb-6">
              <p className="text-sm font-semibold text-[var(--color-ink)] mb-1">The analysis did not complete</p>
              <p className="text-sm text-[var(--color-ink)] m-0">{error} Your text is still here.</p>
            </div>
            <div className="flex gap-4 flex-wrap">
              <button onClick={() => setError('')} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm">
                Try again
              </button>
              <button onClick={onUseQuestionnaire} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm">
                Choose the categories myself instead
              </button>
            </div>
          </>
        )}

        {state === 'review' && (
          <>
            <p className="text-[var(--color-ink-muted)] mb-2">
              {inferredCategories.length > 0
                ? 'Based on your description, the ticked categories below were identified.'
                : 'No categories were identified from your description.'}{' '}
              <strong className="text-[var(--color-ink)]">The AI can miss categories, so please read the
              whole list and tick any others that apply</strong> before continuing. The categories you
              confirm decide which questions you are asked next.
            </p>
            {reasoning && (
              <p className="text-sm text-[var(--color-ink-light)] italic mb-6">"{reasoning}"</p>
            )}

            <div className="space-y-1 mb-8">
              {categories.flatMap(group => group.items).map(item => {
                const selected = inferredCategories.includes(item.id)
                return (
                  <button
                    key={item.id}
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggleCategory(item.id)}
                    className={`flex items-start gap-3 w-full text-left px-3 py-2.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-1 ${
                      selected ? 'bg-[var(--color-accent-light)]' : 'hover:bg-[var(--color-surface-warm)]'
                    }`}
                  >
                    <span aria-hidden="true" className={`w-5 h-5 rounded-[5px] border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                      selected
                        ? 'bg-[var(--color-accent)] border-[var(--color-accent)]'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-surface-card)]'
                    }`}>
                      {selected && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-white">
                          <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </span>
                    <span className="text-[0.95rem] leading-relaxed">{item.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex gap-4 flex-wrap items-center">
              <button onClick={() => onUpdate({ stage: 'input' })} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm hover:bg-[var(--color-surface-warm)] transition-colors">
                &larr; Edit my description
              </button>
              <button
                onClick={handleConfirm}
                className="px-6 py-3 rounded-lg bg-[var(--color-ink)] text-[var(--color-surface)] font-semibold text-sm hover:-translate-y-px hover:shadow-lg transition-all"
              >
                {inferredCategories.length === 0 ? 'None of these apply: continue' : 'Confirm and continue'} &rarr;
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
