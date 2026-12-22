import funders from '@/data/questions/funders.json'
import { PageHeading, RadioPill } from '@/components/ui'

const GRANT_STAGES = [
  { id: 'early', label: 'Early — still shaping the research design' },
  { id: 'mid', label: 'Mid — drafting the application' },
  { id: 'late', label: 'Late — completing the ethics/RRI section' },
  { id: 'post', label: 'Post-submission — reviewing an existing project' },
  { id: 'general', label: 'Not a grant application — general reflection' },
]

interface ContextPageProps {
  funder: string | undefined
  grantStage: string | undefined
  onSetFunder: (id: string | undefined) => void
  onSetGrantStage: (id: string | undefined) => void
  onNext: () => void
  onBack: () => void
}

export function ContextPage({ funder, grantStage, onSetFunder, onSetGrantStage, onNext, onBack }: ContextPageProps) {
  return (
    <section className="page">
      <PageHeading>A little context</PageHeading>
      <p className="lead mb-8">
        These are optional. They help the tool tailor its guidance to your specific situation.
      </p>

      <div className="q-block">
        <fieldset>
          <legend className="question-legend">Are you writing this for a specific funder?</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {funders.map(f => (
              <RadioPill
                key={f.id}
                name="funder"
                value={f.id}
                checked={funder === f.id}
                onChange={() => onSetFunder(f.id)}
              >
                {f.label}
              </RadioPill>
            ))}
          </div>
        </fieldset>
        {funder !== undefined && (
          <p className="text-sm mt-3 mb-0">
            <button onClick={() => onSetFunder(undefined)} className="link">Clear my answer about the funder</button>
          </p>
        )}
      </div>

      <div className="q-block">
        <fieldset>
          <legend className="question-legend">What stage is your application at?</legend>
          <div className="flex flex-col gap-2">
            {GRANT_STAGES.map(s => (
              <RadioPill
                key={s.id}
                name="grant-stage"
                value={s.id}
                checked={grantStage === s.id}
                onChange={() => onSetGrantStage(s.id)}
              >
                {s.label}
              </RadioPill>
            ))}
          </div>
        </fieldset>
        {grantStage !== undefined && (
          <p className="text-sm mt-3 mb-0">
            <button onClick={() => onSetGrantStage(undefined)} className="link">Clear my answer about the stage</button>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mt-4">
        <button onClick={onBack} className="btn btn-secondary">Back</button>
        <button onClick={onNext} className="btn btn-primary">Continue</button>
      </div>
    </section>
  )
}
