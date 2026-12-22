import { useEffect, useRef, useState } from 'react'
import { DeepDiveQuestion } from '@/components/DeepDiveQuestion'
import { PageHeading } from '@/components/ui'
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
      <section className="page">
        <PageHeading>Deep dive</PageHeading>
        <p className="lead mb-8">
          No specific activity categories were selected, so no domain-specific questions apply.
          You can proceed to the reflection step.
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={onBack} className="btn btn-secondary">Back</button>
          <button onClick={onNext} className="btn btn-primary">Continue to reflection</button>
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
    <section className="page">
      {activeDomains.length > 1 && (
        <p className="tag mb-2">Part {domainIndex + 1} of {activeDomains.length}</p>
      )}

      <PageHeading>{currentDomain.title}</PageHeading>
      <p className="lead mb-6">{currentDomain.description}</p>

      {/* The question pages of this step */}
      {activeDomains.length > 1 && (
        <nav aria-label="Question pages in this step" className="mb-8">
          <ol className="flex flex-wrap gap-2 p-0 m-0 list-none">
            {activeDomains.map((d, i) => (
              <li key={d.id}>
                <button
                  onClick={() => { setShowMissing(false); onSetDomainIndex(i) }}
                  aria-current={i === domainIndex ? 'page' : undefined}
                  className="btn btn-secondary btn-small"
                >
                  {i + 1}. {d.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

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

      <hr className="rule" />

      {showMissing && missingHere.length > 0 && (
        <div
          ref={missingRef}
          tabIndex={-1}
          role="alert"
          className="panel panel-attention mt-6 text-sm"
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

      <div className="flex flex-wrap gap-3 mt-8">
        <button onClick={handlePrevDomain} className="btn btn-secondary">
          {domainIndex > 0 ? 'Previous domain' : 'Back'}
        </button>
        <button onClick={handleNextDomain} className="btn btn-primary">
          {isLastDomain ? 'Continue to reflection' : 'Next domain'}
        </button>
      </div>
    </section>
  )
}
