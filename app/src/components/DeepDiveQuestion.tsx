import { useState } from 'react'
import type { QuestionData } from '@/lib/concerns'
import { CheckRow, HelpText, RadioPill } from '@/components/ui'

interface Props {
  question: QuestionData
  answer: string | string[]
  followUpAnswer?: string
  /** Set when the researcher has tried to continue without answering this question */
  needsAnswer?: boolean
  onAnswer: (questionId: string, answer: string | string[]) => void
  onFollowUpAnswer?: (questionId: string, answer: string) => void
}

const YES_NO_UNSURE = [
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
  { id: 'unsure', label: 'Unsure' },
] as const

export function DeepDiveQuestion({ question, answer, followUpAnswer, needsAnswer, onAnswer, onFollowUpAnswer }: Props) {
  const [helpOpen, setHelpOpen] = useState(false)

  const showFollowUp = question.followUp && (
    (question.followUp.condition === 'yes' && answer === 'yes') ||
    (question.followUp.condition === 'unsure' && answer === 'unsure') ||
    (question.followUp.condition === 'any-selected' && Array.isArray(answer) && answer.length > 0 &&
      !answer.every(a => a.endsWith('-no') || a.endsWith('-none') || a.endsWith('-na')))
  )

  const helpId = `help-${question.id}`
  const missingId = `missing-${question.id}`
  const fieldId = `answer-${question.id}`

  const missingNote = needsAnswer && (
    <p id={missingId} className="text-sm font-semibold mb-3">
      <span className="badge badge-moderate mr-2">Unanswered</span>
      This question still needs an answer
    </p>
  )

  const help = question.helpText && (
    <div className="mb-4">
      <button
        onClick={() => setHelpOpen(!helpOpen)}
        aria-expanded={helpOpen}
        aria-controls={helpId}
        className="link text-sm"
      >
        More information
      </button>
      <div id={helpId} hidden={!helpOpen} className="panel text-sm text-[var(--color-ink-muted)] leading-relaxed mt-2">
        <HelpText text={question.helpText} />
      </div>
    </div>
  )

  const followUp = showFollowUp && question.followUp && (
    question.followUp.type === 'yes-no-unsure' ? (
      <fieldset className="mt-5 ml-4 sm:ml-8">
        <legend className="question-legend">
          <span className="tag block">Follow-up question</span>
          {question.followUp.text}
        </legend>
        <div className="flex flex-wrap gap-2">
          {YES_NO_UNSURE.map(opt => (
            <RadioPill
              key={opt.id}
              name={`${question.id}-follow-up`}
              value={opt.id}
              checked={followUpAnswer === opt.id}
              onChange={() => onFollowUpAnswer?.(question.id, opt.id)}
            >
              {opt.label}
            </RadioPill>
          ))}
        </div>
      </fieldset>
    ) : (
      // A follow-up with no answer choices is shown as text only.
      <p className="mt-5 ml-4 sm:ml-8 text-sm font-medium text-[var(--color-ink-muted)]">{question.followUp.text}</p>
    )
  )

  if (question.type === 'free-text') {
    return (
      <div className="q-block">
        <label htmlFor={fieldId} className="question-legend">{question.text}</label>
        {missingNote}
        {help}
        <textarea
          id={fieldId}
          value={typeof answer === 'string' ? answer : ''}
          onChange={e => onAnswer(question.id, e.target.value)}
          aria-describedby={needsAnswer ? missingId : undefined}
          className="field min-h-[80px]"
        />
        {followUp}
      </div>
    )
  }

  return (
    <div className="q-block">
      <fieldset aria-describedby={needsAnswer ? missingId : undefined}>
        <legend className="question-legend">{question.text}</legend>
        {missingNote}
        {help}

        {question.type === 'yes-no-unsure' && (
          <div className="flex flex-wrap gap-2">
            {YES_NO_UNSURE.map(opt => (
              <RadioPill
                key={opt.id}
                name={question.id}
                value={opt.id}
                checked={answer === opt.id}
                onChange={() => onAnswer(question.id, opt.id)}
              >
                {opt.label}
              </RadioPill>
            ))}
          </div>
        )}

        {question.type === 'multi-select' && question.options && (
          <div className="flex flex-col gap-1">
            {question.options.map(opt => {
              const selected = Array.isArray(answer) && answer.includes(opt.id)
              return (
                <CheckRow
                  key={opt.id}
                  checked={selected}
                  onChange={() => {
                    const current = Array.isArray(answer) ? answer : []
                    const next = selected
                      ? current.filter(id => id !== opt.id)
                      : [...current, opt.id]
                    onAnswer(question.id, next)
                  }}
                >
                  {opt.label}
                </CheckRow>
              )
            })}
          </div>
        )}
      </fieldset>
      {followUp}
    </div>
  )
}
