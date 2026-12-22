import { useState, useEffect, useRef } from 'react'
import { useAssessment } from '@/hooks/useAssessment'
import { useTheme } from '@/hooks/useTheme'
import { Stepper } from '@/components/Stepper'
import { SiteFooter } from '@/components/SiteFooter'
import { STEP_LABELS, SITE_NAME } from '@/lib/steps'
import { WelcomePage } from '@/pages/WelcomePage'
import { ContextPage } from '@/pages/ContextPage'
import { ResearchProfilePage } from '@/pages/ResearchProfilePage'
import { DeepDivePage } from '@/pages/DeepDivePage'
import { ReflectionPage } from '@/pages/ReflectionPage'
import { SafeguardsPage } from '@/pages/SafeguardsPage'
import { ResultsPage } from '@/pages/ResultsPage'
import { AboutPage } from '@/pages/AboutPage'
import { PrivacyPage } from '@/pages/PrivacyPage'
import { ExpressPage } from '@/pages/ExpressPage'
import './index.css'

export default function App() {
  const assessment = useAssessment()
  const { theme, toggleTheme } = useTheme()
  const [overlayPage, setOverlayPage] = useState<'about' | 'privacy' | null>(null)

  // Warn before leaving when the user has progressed past the welcome page
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (assessment.currentStepIndex > 0) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [assessment.currentStepIndex])

  // Which page is on screen. The deep dive has several question pages inside
  // one step, and the research profile step has two forms (questionnaire or
  // Express), so each of those counts as a page of its own.
  const { currentStep, currentStepIndex, steps, activeDomains } = assessment
  const domainCount = activeDomains.length
  const domainIndex = Math.min(assessment.activeDomainIndex, Math.max(domainCount - 1, 0))
  const pageKey =
    overlayPage ??
    (currentStep === 'deep-dive'
      ? `deep-dive:${domainIndex}`
      : currentStep === 'research-profile'
      ? `research-profile:${assessment.mode === 'express' ? 'express' : 'questionnaire'}`
      : currentStep)

  const pageTitle = overlayPage
    ? `${overlayPage === 'about' ? 'About' : 'Privacy'} | ${SITE_NAME}`
    : `Step ${currentStepIndex + 1} of ${steps.length}: ${STEP_LABELS[currentStep]}${
        currentStep === 'deep-dive' && domainCount > 1 ? ` (part ${domainIndex + 1} of ${domainCount})` : ''
      } | ${SITE_NAME}`

  useEffect(() => {
    document.title = pageTitle
  }, [pageTitle])

  // When the page changes: go to the top and put keyboard focus on the new
  // main heading, so keyboard and screen-reader users start where sighted
  // users do. Not on first load, which would take focus from the browser.
  const lastPageKey = useRef(pageKey)
  useEffect(() => {
    if (lastPageKey.current === pageKey) return
    lastPageKey.current = pageKey
    // The deep dive moves focus itself when it points out a missing answer.
    if (document.activeElement?.getAttribute('role') === 'alert') return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pageKey])

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-ink)]">
      <Stepper
        steps={assessment.steps}
        currentStepIndex={assessment.currentStepIndex}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={setOverlayPage}
      />

      <main id="main" tabIndex={-1} className="flex-1">
        {overlayPage === 'about' && (
          <AboutPage onBack={() => setOverlayPage(null)} />
        )}
        {overlayPage === 'privacy' && (
          <PrivacyPage onBack={() => setOverlayPage(null)} />
        )}

        {!overlayPage && assessment.currentStep === 'welcome' && (
          <WelcomePage
            mode={assessment.mode}
            onSetMode={assessment.setMode}
            onNext={assessment.nextStep}
            onNavigatePrivacy={() => setOverlayPage('privacy')}
          />
        )}

        {!overlayPage && assessment.currentStep === 'context' && (
          <ContextPage
            funder={assessment.funder}
            grantStage={assessment.grantStage}
            onSetFunder={assessment.setFunder}
            onSetGrantStage={assessment.setGrantStage}
            onNext={assessment.nextStep}
            onBack={assessment.prevStep}
          />
        )}

        {!overlayPage && assessment.currentStep === 'research-profile' && assessment.mode !== 'express' && (
          <ResearchProfilePage
            selectedCategories={assessment.selectedCategories}
            onToggleCategory={assessment.toggleCategory}
            onNext={assessment.nextStep}
            onBack={assessment.prevStep}
          />
        )}

        {!overlayPage && assessment.currentStep === 'research-profile' && assessment.mode === 'express' && (
          <ExpressPage
            express={assessment.express}
            onUpdate={assessment.updateExpress}
            onComplete={(categoryIds: string[]) => {
              assessment.replaceCategories(categoryIds)
              assessment.nextStep()
            }}
            onUseQuestionnaire={() => assessment.setMode('naive')}
            onNavigatePrivacy={() => setOverlayPage('privacy')}
            onBack={assessment.prevStep}
          />
        )}

        {!overlayPage && assessment.currentStep === 'deep-dive' && (
          <DeepDivePage
            activeDomains={assessment.activeDomains}
            answers={assessment.answers}
            followUpAnswers={assessment.followUpAnswers}
            activeDomainIndex={assessment.activeDomainIndex}
            unanswered={assessment.unanswered}
            onAnswer={assessment.setAnswer}
            onFollowUpAnswer={assessment.setFollowUpAnswer}
            onSetDomainIndex={assessment.setActiveDomainIndex}
            onNext={assessment.nextStep}
            onBack={assessment.prevStep}
          />
        )}

        {!overlayPage && assessment.currentStep === 'reflection' && (
          <ReflectionPage
            activeBranches={assessment.activeBranches}
            mode={assessment.mode}
            reflection={assessment.reflection}
            onUpdate={assessment.updateReflection}
            onSetMode={assessment.setMode}
            onNavigatePrivacy={() => setOverlayPage('privacy')}
            onNext={assessment.nextStep}
            onBack={assessment.prevStep}
          />
        )}

        {!overlayPage && assessment.currentStep === 'safeguards' && (
          <SafeguardsPage
            safeguards={assessment.safeguards}
            onUpdate={assessment.setSafeguards}
            onNext={assessment.nextStep}
            onBack={assessment.prevStep}
          />
        )}

        {!overlayPage && assessment.currentStep === 'results' && (
          <ResultsPage
            concerns={assessment.concerns}
            unansweredCount={assessment.unanswered.length}
            safeguards={assessment.safeguards}
            funder={assessment.funder}
            selectedCategories={assessment.selectedCategories}
            activeBranches={assessment.activeBranches}
            onBack={assessment.prevStep}
          />
        )}
      </main>

      <SiteFooter onNavigate={setOverlayPage} />
    </div>
  )
}
