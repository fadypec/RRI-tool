import { ExternalLink, PageHeading } from '@/components/ui'

interface AboutPageProps {
  onBack: () => void
}

export function AboutPage({ onBack }: AboutPageProps) {
  return (
    <section className="page">
        <PageHeading className="mb-6">About RRI STEER</PageHeading>

        <div className="space-y-6 text-[var(--color-ink-muted)] leading-relaxed">
          <p>
            RRI STEER — <strong>S</strong>ecurity <strong>T</strong>hinking for <strong>E</strong>thical and <strong>E</strong>ffective <strong>R</strong>esearch — is a structured reflection tool that helps academic researchers identify
            and think through the dual-use and security implications of their research. It is designed
            primarily for UK-based PIs writing grant applications, but is useful for any researcher
            who wants to consider how their work might be misused.
          </p>

          <h2 className="section-title text-[var(--color-ink)] pt-6 border-t border-[var(--color-border)]">What it does</h2>
          <p>
            The tool guides you through a structured assessment that identifies potential dual-use
            concerns based on the materials, methods, and technologies in your research. It then
            helps you articulate these considerations in the ethics/RRI section of your grant
            application, using template text that you adapt to your specific situation.
          </p>

          <h2 className="section-title text-[var(--color-ink)] pt-6 border-t border-[var(--color-border)]">What it doesn't do</h2>
          <ul className="list-disc ml-6 space-y-2">
            <li>It does not replace institutional review (ethics committees, biosafety committees, export control review)</li>
            <li>It does not provide authoritative compliance assessment</li>
            <li>It does not store any information about you or your research</li>
            <li>It is not endorsed by UKRI or any other funding body</li>
          </ul>

          <h2 className="section-title text-[var(--color-ink)] pt-6 border-t border-[var(--color-border)]">Who built it</h2>
          <p>
            RRI STEER was built by{' '}
            <ExternalLink href="https://fady.phd">
              Dr Paul-Enguerrand Fady
            </ExternalLink>{' '}
            at the{' '}
            <ExternalLink href="https://www.longtermresilience.org/">
              Centre for Long-Term Resilience
            </ExternalLink>{' '}
            (CLTR), an independent non-profit think-tank based in London that works to strengthen
            global resilience against extreme risks. This tool is part of CLTR's work on responsible
            innovation and biosecurity.
          </p>

          <h2 className="section-title text-[var(--color-ink)] pt-6 border-t border-[var(--color-border)]">Open source</h2>
          <p>
            RRI STEER is open source under the Apache 2.0 licence. The source code, risk
            taxonomies, and assessment logic are all publicly available and auditable.
          </p>

          <h2 className="section-title text-[var(--color-ink)] pt-6 border-t border-[var(--color-border)]">Feedback</h2>
          <p>
            We welcome feedback on the tool's usefulness, accuracy, and coverage. If you find
            that the tool missed something important, or surfaced something that wasn't relevant,
            please let us know — this helps us improve the assessment for all researchers.
          </p>
        </div>

        <button onClick={onBack} className="btn btn-secondary mt-10">
          Back to assessment
        </button>
    </section>
  )
}
