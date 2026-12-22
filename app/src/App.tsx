import { useState, useEffect } from 'react'
import { useAssessment } from '@/hooks/useAssessment'
import { useTheme } from '@/hooks/useTheme'
import { Stepper } from '@/components/Stepper'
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

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-ink)]">
      <Stepper
        steps={assessment.steps}
        currentStep={assessment.currentStep}
        currentStepIndex={assessment.currentStepIndex}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={setOverlayPage}
      />

      <main className="pt-16">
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
            theme={theme}
            onBack={assessment.prevStep}
          />
        )}
      </main>
    </div>
  )
}
