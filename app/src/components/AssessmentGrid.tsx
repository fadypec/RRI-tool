import type { ConcernLevel, Preparedness } from '@/types/assessment'
import { GRID_LABELS } from '@/lib/scoring'

interface Props {
  concernLevel: ConcernLevel
  preparedness: Preparedness
}

const CONCERN_LEVELS: ConcernLevel[] = ['significant', 'moderate', 'low']
const PREPAREDNESS_LEVELS: Preparedness[] = ['not_addressed', 'partial', 'well_managed']

const CONCERN_LABELS: Record<ConcernLevel, string> = {
  significant: 'Significant',
  moderate: 'Moderate',
  low: 'Low',
}

const PREPAREDNESS_LABELS: Record<Preparedness, string> = {
  not_addressed: 'Not addressed',
  partial: 'Partially addressed',
  well_managed: 'Well-managed',
}

/**
 * The colour of each cell, from the light CLTR data colours. This is the one
 * place in the tool where colour carries meaning, so every cell also says what
 * it means in words, and the text is navy on every tint (9.9:1 or better).
 * The same tints are used in the day and night themes.
 */
const CELL_TINT: Record<string, string> = {
  'significant-not_addressed': 'var(--color-tier-significant-bg)',
  'significant-partial':       'var(--color-tier-moderate-bg)',
  'significant-well_managed':  'var(--color-tier-low-bg)',
  'moderate-not_addressed':    'var(--color-tier-moderate-bg)',
  'moderate-partial':          'var(--color-tier-watch-bg)',
  'moderate-well_managed':     'var(--color-tier-low-bg)',
  'low-not_addressed':         'var(--color-tier-watch-bg)',
  'low-partial':               'var(--color-tier-low-bg)',
  'low-well_managed':          'var(--color-tier-low-bg)',
}

/** A cell label on one line: "Well-\ndocumented" becomes "Well-documented". */
function oneLine(label: string): string {
  return label.replace(/-\n/g, '-').replace(/\n/g, ' ')
}

/** The result as a plain sentence, for the text above the grid. */
export function ResultSentence({ concernLevel, preparedness }: Props) {
  const label = oneLine(GRID_LABELS[concernLevel]?.[preparedness] ?? '')
  return (
    <p className="text-lg leading-relaxed">
      Your result: concern level <strong>{CONCERN_LABELS[concernLevel]}</strong>; preparedness{' '}
      <strong>{PREPAREDNESS_LABELS[preparedness]}</strong>
      {label && <> ({label})</>}.
    </p>
  )
}

/** The three-by-three grid of concern level against preparedness, as a real table. */
export function AssessmentGrid({ concernLevel, preparedness }: Props) {
  return (
    <table className="result-grid">
      <caption className="tag tag-quiet">
        Rows: concern level. Columns: preparedness.
      </caption>
      <thead>
        <tr>
          <td className="result-grid-corner" />
          {PREPAREDNESS_LEVELS.map(prep => (
            <th key={prep} scope="col">{PREPAREDNESS_LABELS[prep]}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {CONCERN_LEVELS.map(cl => (
          <tr key={cl}>
            <th scope="row"><span>{CONCERN_LABELS[cl]}</span></th>
            {PREPAREDNESS_LEVELS.map(prep => {
              const isActive = cl === concernLevel && prep === preparedness
              const key = `${cl}-${prep}`
              return (
                <td
                  key={key}
                  data-selected={isActive ? '' : undefined}
                  style={{ background: CELL_TINT[key] }}
                >
                  {isActive && <span className="result-grid-yours">Your result<span className="sr-only">: </span></span>}
                  {GRID_LABELS[cl]?.[prep] ?? ''}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
