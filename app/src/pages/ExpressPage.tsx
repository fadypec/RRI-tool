import { useEffect, useRef, useState } from 'react'
import { classifyResearch } from '@/lib/api'
import { CheckRow, Notice, PageHeading } from '@/components/ui'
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

  // The form, the review list and the error message replace one another on
  // this page. When one of them appears, put keyboard focus on the heading so
  // it is not left on a button that has gone. (While loading, the status
  // message is announced instead.)
  const lastState = useRef(state)
  useEffect(() => {
    if (lastState.current === state) return
    lastState.current = state
    if (state === 'loading') return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    // An error message takes focus itself, so that it is read out and the next Tab reaches its buttons.
    const target = document.querySelector<HTMLElement>(state === 'error' ? 'main [role="alert"]' : 'main h1')
    target?.focus({ preventScroll: true })
  }, [state])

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
    <section className="page">
      <PageHeading>Express assessment</PageHeading>

      {state === 'input' && (
        <>
          <p className="lead mb-6">
            Paste your research abstract, methods section, or a brief description of your work.
            The tool will identify relevant dual-use categories and route your assessment automatically.
          </p>

          <label htmlFor="express-text" className="field-label">
            Your research description (what you are studying, the methods you use, the materials involved)
          </label>
          <textarea
            id="express-text"
            value={text}
            maxLength={10000}
            onChange={e => setText(e.target.value)}
            className="field min-h-[200px]"
          />

          <p className="text-sm text-[var(--color-ink-muted)] mt-2 mb-6">
            Nothing is sent until you press the button. Your text then goes to this site's server and on to
            the Anthropic API to be sorted into categories. Our server does not keep it, and Anthropic does
            not use it to train its models.{' '}
            <button onClick={onNavigatePrivacy} className="link">
              How your text is handled
            </button>
          </p>

          <div className="flex flex-wrap gap-3 items-center">
            <button onClick={onBack} className="btn btn-secondary">Back</button>
            <button
              onClick={handleAnalyze}
              disabled={!text.trim()}
              aria-describedby={text.trim() ? undefined : 'express-hint'}
              className="btn btn-primary"
            >
              Analyse research
            </button>
            {!text.trim() && (
              <p id="express-hint" className="text-sm text-[var(--color-ink-muted)] m-0 basis-full sm:basis-auto">
                Paste or type a description in the box above to continue.
              </p>
            )}
          </div>
        </>
      )}

      {state === 'loading' && (
        <div role="status" className="flex flex-col items-center justify-center py-20">
          <div aria-hidden="true" className="hidden motion-safe:block w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full motion-safe:animate-spin mb-4" />
          <p className="text-[var(--color-ink-muted)]">Analysing your research description…</p>
        </div>
      )}

      {state === 'error' && (
        <>
          <Notice label="Problem" attention role="alert" className="mb-6">
            <p className="font-semibold mb-1">The analysis did not complete</p>
            <p className="m-0">{error} Your text is still here.</p>
          </Notice>
          <div className="flex gap-3 flex-wrap">
            <button onClick={() => setError('')} className="btn btn-secondary">
              Try again
            </button>
            <button onClick={onUseQuestionnaire} className="btn btn-secondary">
              Choose the categories myself instead
            </button>
          </div>
        </>
      )}

      {state === 'review' && (
        <>
          <p className="lead mb-2">
            {inferredCategories.length > 0
              ? 'Based on your description, the ticked categories below were identified.'
              : 'No categories were identified from your description.'}{' '}
            <strong className="text-[var(--color-ink)]">The AI can miss categories, so please read the
            whole list and tick any others that apply</strong> before continuing. The categories you
            confirm decide which questions you are asked next.
          </p>
          {reasoning && (
            <p className="text-sm text-[var(--color-ink-muted)] italic mb-6">"{reasoning}"</p>
          )}

          <fieldset className="mb-8 mt-6">
            <legend className="tag mb-3">Categories</legend>
            <div className="flex flex-col gap-1">
              {categories.flatMap(group => group.items).map(item => (
                <CheckRow
                  key={item.id}
                  id={`express-category-${item.id}`}
                  checked={inferredCategories.includes(item.id)}
                  onChange={() => toggleCategory(item.id)}
                >
                  {item.label}
                </CheckRow>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-3 flex-wrap items-center">
            <button onClick={() => onUpdate({ stage: 'input' })} className="btn btn-secondary">
              Edit my description
            </button>
            <button onClick={handleConfirm} className="btn btn-primary">
              {inferredCategories.length === 0 ? 'None of these apply: continue' : 'Confirm and continue'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
