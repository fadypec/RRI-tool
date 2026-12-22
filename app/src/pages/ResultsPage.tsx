import { useMemo, useState } from 'react'
import { AssessmentGrid, ResultSentence } from '@/components/AssessmentGrid'
import { Notice, PageHeading } from '@/components/ui'
import { assembleTemplate, countWords, generateMarkdown } from '@/lib/templateAssembly'
import { computeConcernLevel, computePreparedness, CELL_FRAMING, GRID_LABELS } from '@/lib/scoring'
import { downloadPdf } from '@/lib/pdfExport'
import type { AssessmentResult, Concern, SafeguardResponses } from '@/types/assessment'

const BROADER_LINKS = [
  { href: 'https://tas.ac.uk/responsible-research-innovation/', label: 'Public engagement — TAS Hub RRI Cards' },
  { href: 'https://www.ukri.org/manage-your-award/publishing-your-research-findings/making-your-research-publications-open-access/', label: 'Open access — UKRI Policy' },
  { href: 'https://www.ukri.org/what-we-do/supporting-healthy-research-and-innovation-culture/equality-diversity-and-inclusion/', label: 'EDI — UKRI Guidance' },
  { href: 'https://ukrio.org/research-integrity/the-concordat-to-support-research-integrity/', label: 'Research integrity — UK Concordat' },
  { href: 'https://www.ukri.org/manage-your-award/good-research-resource-hub/environmental-sustainability/', label: 'Environmental sustainability — UKRI Guidance' },
  { href: 'https://orbit-rri.org/tools/self-assessment-tool/', label: 'RRI self-reflection — ORBIT Tool' },
]

interface ResultsPageProps {
  concerns: Concern[]
  /** Questions that still have no answer; a result is only shown when this is 0 */
  unansweredCount: number
  safeguards: SafeguardResponses
  funder: string | undefined
  selectedCategories: string[]
  activeBranches: string[]
  onBack: () => void
}

export function ResultsPage({ concerns, unansweredCount, safeguards, funder, selectedCategories, activeBranches, onBack }: ResultsPageProps) {
  const [pdfLoading, setPdfLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [exportError, setExportError] = useState('')

  const concernLevel = computeConcernLevel(concerns)
  const preparedness = computePreparedness(safeguards)
  const framing = CELL_FRAMING[concernLevel]?.[preparedness] ?? ''

  const result: AssessmentResult = useMemo(() => ({
    concernLevel,
    preparedness,
    concerns,
    funder,
    selectedCategories,
    activeBranches: activeBranches as AssessmentResult['activeBranches'],
  }), [concernLevel, preparedness, concerns, funder, selectedCategories, activeBranches])

  const templateText = useMemo(() => assembleTemplate(result), [result])
  const wordCount = countWords(templateText)

  const handleDownloadMd = () => {
    const md = generateMarkdown(result, templateText)
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rri-steer-assessment-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadPdf = async () => {
    setPdfLoading(true)
    setExportError('')
    setStatus('Preparing your PDF…')
    try {
      await downloadPdf(
        result,
        GRID_LABELS[concernLevel]?.[preparedness] ?? '',
        framing,
        templateText,
        `rri-steer-assessment-${new Date().toISOString().slice(0, 10)}.pdf`,
      )
      setStatus('PDF downloaded.')
    } catch {
      setStatus('')
      setExportError('The PDF could not be created. Use "Download Markdown" or copy the draft text instead: your results are still on this page.')
    } finally {
      setPdfLoading(false)
    }
  }

  const handleCopyTemplate = async () => {
    setExportError('')
    try {
      await navigator.clipboard.writeText(templateText)
      setStatus('Draft text copied to the clipboard.')
    } catch {
      setStatus('')
      setExportError('The text could not be copied automatically. Select the draft text below and copy it by hand.')
    }
  }

  const signalBadge: Record<string, string> = {
    significant: 'badge badge-significant',
    moderate: 'badge badge-moderate',
    note: 'badge',
  }

  if (unansweredCount > 0) {
    // The question pages do not let anyone through with gaps, so this is a
    // safety net: never show a result worked out from missing answers.
    return (
      <section className="page">
        <PageHeading>Your assessment is not complete</PageHeading>
        <p className="lead mb-8">
          {unansweredCount === 1 ? '1 question has' : `${unansweredCount} questions have`} no answer yet, so a
          result cannot be shown. Go back to the question pages and answer {unansweredCount === 1 ? 'it' : 'them'}:
          &ldquo;Unsure&rdquo; is a valid answer.
        </p>
        <button onClick={onBack} className="btn btn-secondary">Back</button>
      </section>
    )
  }

  const shownConcerns = concerns.filter(c => c.signal !== 'none')
  const overLimit = wordCount > 500

  return (
    <section className="page">
      <PageHeading>Your assessment</PageHeading>
      <p className="lead mb-6">Based on your responses across all phases</p>

      {/* The result in words first, then the grid */}
      <ResultSentence concernLevel={concernLevel} preparedness={preparedness} />

      <div className="mt-6">
        <AssessmentGrid concernLevel={concernLevel} preparedness={preparedness} />
      </div>

      <p className="text-[var(--color-ink-muted)] mt-6 mb-10 leading-relaxed">
        {framing}
      </p>

      {/* Why this assessment */}
      <div className="q-block">
        <h2 className="section-title mb-2">Why this assessment</h2>
        <p className="text-sm text-[var(--color-ink-muted)] mb-2">
          The following factors contributed to your concern level and preparedness rating.
        </p>

        {concerns.length === 0 ? (
          <p className="text-[var(--color-ink-muted)] mt-4">
            No specific dual-use concerns were identified based on your responses. This does not guarantee
            the absence of concerns — the assessment is only as good as the information provided.
          </p>
        ) : (
          <ul className="list-none p-0 m-0">
            {shownConcerns.map((concern, i) => (
              <li
                key={concern.id}
                className={`py-4 ${i > 0 ? 'border-t border-[var(--color-border)]' : ''}`}
              >
                <span className={signalBadge[concern.signal] ?? signalBadge.note}>{concern.signal}</span>
                <h3 className="font-semibold mt-2 mb-1">{concern.title}</h3>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed m-0">
                  {concern.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Template output */}
      <div className="q-block">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="section-title m-0">Draft RRI text</h2>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`text-sm ${overLimit ? 'font-semibold text-[var(--color-ink)]' : 'text-[var(--color-ink-muted)]'}`}>
              {wordCount} / 500 words{overLimit && `: ${wordCount - 500} over the limit`}
            </span>
            <button onClick={handleCopyTemplate} className="btn btn-secondary btn-small">
              Copy to clipboard
            </button>
          </div>
        </div>
        <div className="panel leading-[1.7] whitespace-pre-line">
          {templateText.split(/(\[PLACEHOLDER:[^\]]+\])/).map((part, i) => {
            if (part.startsWith('[PLACEHOLDER:')) {
              return (
                <span key={i} className="bg-[var(--color-accent-light)] px-1 rounded-[3px] font-medium">
                  {part}
                </span>
              )
            }
            // The draft marks a few words as **bold** (Markdown); show them bold here.
            return (
              <span key={i}>
                {part.split(/(\*\*[^*]+\*\*)/).map((piece, j) =>
                  /^\*\*[^*]+\*\*$/.test(piece) ? <strong key={j}>{piece.slice(2, -2)}</strong> : piece,
                )}
              </span>
            )
          })}
        </div>
      </div>

      {/* Broader RRI links */}
      <div className="q-block">
        <h2 className="section-title mb-2">Broader RRI considerations</h2>
        <p className="text-sm text-[var(--color-ink-muted)] mb-3">
          For dimensions beyond dual-use and security (each link opens in a new tab):
        </p>
        <ul className="list-none p-0 m-0 flex flex-col gap-2">
          {BROADER_LINKS.map(link => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="link">{link.label}</a>
            </li>
          ))}
        </ul>
      </div>

      {/* Export bar: navy in both themes, so it reads as the place to save the work */}
      <div
        data-theme="dark"
        className="rounded-[5px] p-5 mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[var(--color-surface)] text-[var(--color-ink)] border border-[var(--color-border)]"
      >
        <p className="text-sm m-0 text-[var(--color-ink-muted)]">
          <strong className="text-[var(--color-ink)]">Your results are not stored.</strong> Download before closing this page.
        </p>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button onClick={handleDownloadPdf} disabled={pdfLoading} className="btn btn-primary btn-small">
            {pdfLoading ? 'Preparing…' : 'Download PDF'}
          </button>
          <button onClick={handleDownloadMd} className="btn btn-secondary btn-small">
            Download Markdown
          </button>
        </div>
      </div>

      <p role="status" className="text-sm text-[var(--color-ink-muted)] mt-3 mb-0 min-h-[1.5em]">{status}</p>
      {exportError && (
        <Notice label="Problem" attention role="alert" className="mt-2">
          <p className="m-0">{exportError}</p>
        </Notice>
      )}

      <Notice className="mt-4">
        <p className="m-0">
          This assessment does not replace institutional review. The concern level reflects the inherent
          dual-use characteristics of your research; the preparedness axis reflects the safeguards you
          have described.
        </p>
      </Notice>

      <div className="mt-8">
        <button onClick={onBack} className="btn btn-secondary">Back to safeguards</button>
      </div>
    </section>
  )
}
