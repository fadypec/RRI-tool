import { useState } from 'react'
import categories from '@/data/questions/phase2_categories.json'
import { CheckRow, HelpText, PageHeading } from '@/components/ui'

interface ResearchProfilePageProps {
  selectedCategories: string[]
  onToggleCategory: (id: string) => void
  onNext: () => void
  onBack: () => void
}

/** A short name for a reference list, shown in place of its full web address. */
function referenceLabel(url: string): string {
  if (url.includes('opcw.org')) return 'CWC Schedules'
  if (url.includes('australia')) return 'Australia Group list'
  if (url.includes('wassenaar')) return 'Wassenaar list'
  if (url.includes('hse.gov.uk')) return 'ACDP list'
  return 'link'
}

export function ResearchProfilePage({
  selectedCategories,
  onToggleCategory,
  onNext,
  onBack,
}: ResearchProfilePageProps) {
  const [openHelp, setOpenHelp] = useState<string | null>(null)

  return (
    <section className="page">
      <PageHeading>What does your research involve?</PageHeading>
      <p className="lead mb-8">
        Select all that apply. Each selection activates relevant assessment questions in the next step.
      </p>

      {categories.map(group => (
        <div key={group.id} className="q-block">
          <fieldset>
            <legend className="tag mb-3">{group.title}</legend>

            {group.items.map(item => {
              const helpVisible = openHelp === item.id
              const helpId = `help-${item.id}`
              return (
                <div key={item.id} className="mb-1">
                  <CheckRow
                    id={`category-${item.id}`}
                    checked={selectedCategories.includes(item.id)}
                    onChange={() => onToggleCategory(item.id)}
                  >
                    {item.label}
                  </CheckRow>
                  {item.helpText && (
                    <div className="ml-11 mb-2">
                      <button
                        onClick={() => setOpenHelp(helpVisible ? null : item.id)}
                        aria-expanded={helpVisible}
                        aria-controls={helpId}
                        className="link text-sm"
                      >
                        More information<span className="sr-only"> about {item.label}</span>
                      </button>
                      <div id={helpId} hidden={!helpVisible} className="panel text-sm text-[var(--color-ink-muted)] leading-relaxed mt-2">
                        <HelpText text={item.helpText} linkLabel={referenceLabel} />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </fieldset>
        </div>
      ))}

      <div className="flex flex-wrap gap-3 mt-4">
        <button onClick={onBack} className="btn btn-secondary">Back</button>
        <button onClick={onNext} className="btn btn-primary">Continue to deep dive</button>
      </div>
    </section>
  )
}
