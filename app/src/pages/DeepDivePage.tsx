import { useEffect, useRef, useState } from 'react'
import { DeepDiveQuestion } from '@/components/DeepDiveQuestion'
import { isUnanswered } from '@/lib/concerns'
import type { Answer, Answers, DomainData, FollowUpAnswers } from '@/lib/concerns'

interface DeepDivePageProps {
  activeDomains: DomainData[]
  answers: Answers
  followUpAnswers: FollowUpAnswers
  activeDomainIndex: number
  /** Every question, on any page, that still needs an answer */
  unanswered: { domainId: string; questionId: string }[]
  onAnswer: (questionId: string, answer: Answer) => void
  onFollowUpAnswer: (questionId: string, answer: string) => void
  onSetDomainIndex: (index: number) => void
  onNext: () => void
  onBack: () => void
}

export function DeepDivePage({
  activeDomains,
  answers,
  followUpAnswers,
  activeDomainIndex,
  unanswered,
  onAnswer,
  onFollowUpAnswer,
  onSetDomainIndex,
  onNext,
  onBack,
}: DeepDivePageProps) {
  // Set once the researcher has tried to move on, so that missing answers are
  // pointed out only after they have had the chance to give them.
  const [showMissing, setShowMissing] = useState(false)
  const missingRef = useRef<HTMLDivElement>(null)
  const [focusMissing, setFocusMissing] = useState(0)

  useEffect(() => {
    if (focusMissing > 0) missingRef.current?.focus()
  }, [focusMissing])

  if (activeDomains.length === 0) {
    // No domains active — skip to reflection
    return (
      <section className="min-h-screen flex flex-col items-center px-6 pt-20 pb-16">
        <div className="max-w-[720px] w-full">
          <h1 className="font-[family-name:var(--font-display)] text-3xl mb-3">Deep Dive</h1>
          <p className="text-[var(--color-ink-muted)] mb-8">
            No specific activity categories were selected, so no domain-specific questions apply.
            You can proceed to the reflection step.
          </p>
          <div className="flex gap-4">
            <button onClick={onBack} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm">
              &larr; Back
            </button>
            <button onClick={onNext} className="px-6 py-3 rounded-lg bg-[var(--color-ink)] text-[var(--color-surface)] font-semibold text-sm">
              Continue to reflection &rarr;
            </button>
          </div>
        </div>
      </section>
    )
  }

  const domainIndex = Math.min(activeDomainIndex, activeDomains.length - 1)
  const currentDomain = activeDomains[domainIndex]
  const isLastDomain = domainIndex === activeDomains.length - 1
  const missingHere = unanswered.filter(u => u.domainId === currentDomain.id)

  const pointOutMissing = () => {
    setShowMissing(true)
    setFocusMissing(n => n + 1)
  }

  const handleNextDomain = () => {
    if (missingHere.length > 0) {
      pointOutMissing()
      return
    }
    if (!isLastDomain) {
      setShowMissing(false)
      onSetDomainIndex(domainIndex + 1)
      return
    }
    // Last page: every page must be complete before a result is worked out.
    if (unanswered.length > 0) {
      const firstIncomplete = activeDomains.findIndex(d => d.id === unanswered[0].domainId)
      if (firstIncomplete >= 0) onSetDomainIndex(firstIncomplete)
      pointOutMissing()
      return
    }
    onNext()
  }

  const handlePrevDomain = () => {
    if (domainIndex > 0) {
      setShowMissing(false)
      onSetDomainIndex(domainIndex - 1)
    } else {
      onBack()
    }
  }

  return (
    <section className="min-h-screen flex flex-col items-center px-6 pt-20 pb-16">
      <div className="max-w-[720px] w-full">
        {/* Domain tabs */}
        {activeDomains.length > 1 && (
          <div className="flex gap-2 mb-6 flex-wrap">
            {activeDomains.map((d, i) => (
              <button
                key={d.id}
                onClick={() => { setShowMissing(false); onSetDomainIndex(i) }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  i === domainIndex
                    ? 'bg-[var(--color-accent)] text-white'
                    : i < domainIndex
                    ? 'bg-[var(--color-tier-low-bg)] text-[var(--color-tier-low)]'
                    : 'bg-[var(--color-surface-warm)] text-[var(--color-ink-light)]'
                }`}
              >
                {d.title}
              </button>
            ))}
          </div>
        )}

        <h1 className="font-[family-name:var(--font-display)] text-3xl mb-2">
          {currentDomain.title}
        </h1>
        <p className="text-[var(--color-ink-muted)] mb-8">{currentDomain.description}</p>

        {currentDomain.questions.map(question => (
          <DeepDiveQuestion
            key={question.id}
            question={question}
            answer={answers[question.id] ?? (question.type === 'multi-select' ? [] : '')}
            followUpAnswer={followUpAnswers[question.id]}
            needsAnswer={showMissing && isUnanswered(question, answers, followUpAnswers)}
            onAnswer={onAnswer}
            onFollowUpAnswer={onFollowUpAnswer}
          />
        ))}

        {showMissing && missingHere.length > 0 && (
          <div
            ref={missingRef}
            tabIndex={-1}
            role="alert"
            className="p-4 bg-[var(--color-tier-moderate-bg)] border border-[var(--color-tier-moderate)] rounded-lg mt-6 text-sm text-[var(--color-ink)]"
          >
            <strong>
              {missingHere.length === 1
                ? '1 question on this page still needs an answer.'
                : `${missingHere.length} questions on this page still need an answer.`}
            </strong>{' '}
            They are marked above. If you do not know, choose &ldquo;Unsure&rdquo;: that is a useful answer, and
            your result is only worked out once every question has one.
          </div>
        )}

        <div className="flex gap-4 mt-8">
          <button onClick={handlePrevDomain} className="px-6 py-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-card)] font-semibold text-sm hover:bg-[var(--color-surface-warm)] transition-colors">
            &larr; {domainIndex > 0 ? 'Previous domain' : 'Back'}
          </button>
          <button onClick={handleNextDomain} className="px-6 py-3 rounded-lg bg-[var(--color-ink)] text-[var(--color-surface)] font-semibold text-sm hover:-translate-y-px hover:shadow-lg transition-all">
            {isLastDomain ? 'Continue to reflection' : 'Next domain'} &rarr;
          </button>
        </div>
      </div>
    </section>
  )
}
