import type { SafeguardResponses } from '@/types/assessment'
import { CheckRow, Notice, PageHeading } from '@/components/ui'

const OVERSIGHT_OPTIONS = [
  { id: 'biosafety', label: 'Institutional biosafety committee review' },
  { id: 'rec', label: 'Research ethics committee (REC) review' },
  { id: 'home-office', label: 'Home Office licence (animal research)' },
  { id: 'nhs-rec', label: 'NHS REC approval (human participants)' },
  { id: 'gm-safety', label: 'GM safety committee approval' },
  { id: 'export-control', label: 'Export control review' },
  { id: 'security-review', label: 'Institutional security review' },
  { id: 'none', label: 'None of the above' },
  { id: 'unsure', label: "I'm not sure what applies" },
]

const MITIGATION_OPTIONS = [
  { id: 'risk-assessment', label: 'Conducted a formal risk assessment' },
  { id: 'biosecurity-consult', label: 'Consulted with a biosafety or biosecurity officer' },
  { id: 'collaborator-discussion', label: 'Discussed dual-use implications with collaborators' },
  { id: 'lower-risk-alternatives', label: 'Considered alternative lower-risk approaches' },
  { id: 'responsible-publication', label: 'Planned for responsible publication (e.g., omitting sensitive details)' },
  { id: 'none', label: 'None of the above' },
]

interface SafeguardsPageProps {
  safeguards: SafeguardResponses
  onUpdate: (safeguards: SafeguardResponses) => void
  onNext: () => void
  onBack: () => void
}

export function SafeguardsPage({ safeguards, onUpdate, onNext, onBack }: SafeguardsPageProps) {
  const toggleOversight = (id: string) => {
    let next: string[]
    if (id === 'none' || id === 'unsure') {
      next = safeguards.oversight.includes(id) ? [] : [id]
    } else {
      next = safeguards.oversight.filter(o => o !== 'none' && o !== 'unsure')
      next = next.includes(id) ? next.filter(o => o !== id) : [...next, id]
    }
    onUpdate({ ...safeguards, oversight: next })
  }

  const toggleMitigation = (id: string) => {
    let next: string[]
    if (id === 'none') {
      next = safeguards.mitigationSteps.includes(id) ? [] : [id]
    } else {
      next = safeguards.mitigationSteps.filter(m => m !== 'none')
      next = next.includes(id) ? next.filter(m => m !== id) : [...next, id]
    }
    onUpdate({ ...safeguards, mitigationSteps: next })
  }

  const noOversight = safeguards.oversight.includes('none') || safeguards.oversight.includes('unsure')

  return (
    <section className="page">
      <PageHeading>Existing safeguards</PageHeading>
      <p className="lead mb-8">
        Tell us what institutional oversight and risk management measures are already in place.
        This helps us tailor the output — acknowledging what you've done rather than suggesting you start from scratch.
      </p>

      <div className="q-block">
        <fieldset>
          <legend className="question-legend">
            What institutional oversight or safeguards currently apply to your research?
          </legend>
          <div className="flex flex-col gap-1">
            {OVERSIGHT_OPTIONS.map(opt => (
              <CheckRow
                key={opt.id}
                id={`oversight-${opt.id}`}
                checked={safeguards.oversight.includes(opt.id)}
                onChange={() => toggleOversight(opt.id)}
              >
                {opt.label}
              </CheckRow>
            ))}
          </div>
        </fieldset>

        <div aria-live="polite">
          {noOversight && (
            <Notice className="mt-4">
              <p>
                Consider contacting your institution's research governance office to understand what oversight
                may apply to your work. This is especially important given the activity areas you've identified.
              </p>
            </Notice>
          )}
        </div>
      </div>

      <div className="q-block">
        <fieldset>
          <legend className="question-legend">Have you already taken any of the following steps?</legend>
          <div className="flex flex-col gap-1">
            {MITIGATION_OPTIONS.map(opt => (
              <CheckRow
                key={opt.id}
                id={`mitigation-${opt.id}`}
                checked={safeguards.mitigationSteps.includes(opt.id)}
                onChange={() => toggleMitigation(opt.id)}
              >
                {opt.label}
              </CheckRow>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-wrap gap-3 mt-4">
        <button onClick={onBack} className="btn btn-secondary">Back</button>
        <button onClick={onNext} className="btn btn-primary">See results</button>
      </div>
    </section>
  )
}
