import { useState, useCallback, useMemo } from 'react'
import type {
  Mode,
  Step,
  SafeguardResponses,
  ReflectionState,
  ExpressState,
} from '@/types/assessment'
import { computeConcerns, getActiveDomains, unansweredQuestions } from '@/lib/concerns'
import type { Answer, Answers, FollowUpAnswers } from '@/lib/concerns'
import { DOMAIN_DATA, branchesForCategories } from '@/lib/questionData'

const STEPS: Step[] = [
  'welcome',
  'context',
  'research-profile',
  'deep-dive',
  'reflection',
  'safeguards',
  'results',
]

const EMPTY_REFLECTION: ReflectionState = {
  reflected: {},
  notes: {},
  misuseText: '',
  misuseAnalysis: null,
}

const EMPTY_EXPRESS: ExpressState = {
  text: '',
  stage: 'input',
  categories: [],
  reasoning: '',
}

/**
 * Everything the researcher has entered, held in one place for the whole visit.
 *
 * Pages read and write this state instead of keeping their own, so nothing is
 * lost when a page is left and returned to (Back, About, Privacy). The domain
 * branches, the question pages and the concerns are worked out from the answers
 * each time, so they can never fall out of step with them.
 */
export function useAssessment() {
  const [mode, setMode] = useState<Mode>('naive')
  const [currentStep, setCurrentStep] = useState<Step>('welcome')
  const [funder, setFunder] = useState<string | undefined>()
  const [grantStage, setGrantStage] = useState<string | undefined>()
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [answers, setAnswers] = useState<Answers>({})
  const [followUpAnswers, setFollowUpAnswers] = useState<FollowUpAnswers>({})
  const [activeDomainIndex, setActiveDomainIndex] = useState(0)
  const [reflection, setReflection] = useState<ReflectionState>(EMPTY_REFLECTION)
  const [express, setExpress] = useState<ExpressState>(EMPTY_EXPRESS)
  const [safeguards, setSafeguards] = useState<SafeguardResponses>({
    oversight: [],
    mitigationSteps: [],
  })

  const currentStepIndex = STEPS.indexOf(currentStep)

  const activeBranches = useMemo(() => branchesForCategories(selectedCategories), [selectedCategories])

  const activeDomains = useMemo(
    () => getActiveDomains(DOMAIN_DATA, activeBranches, selectedCategories),
    [activeBranches, selectedCategories],
  )

  const concerns = useMemo(
    () => computeConcerns(activeDomains, answers, followUpAnswers),
    [activeDomains, answers, followUpAnswers],
  )

  const unanswered = useMemo(
    () => unansweredQuestions(activeDomains, answers, followUpAnswers),
    [activeDomains, answers, followUpAnswers],
  )

  const nextStep = useCallback(() => {
    setCurrentStep(step => {
      const idx = STEPS.indexOf(step)
      return idx < STEPS.length - 1 ? STEPS[idx + 1] : step
    })
  }, [])

  const prevStep = useCallback(() => {
    setCurrentStep(step => {
      const idx = STEPS.indexOf(step)
      return idx > 0 ? STEPS[idx - 1] : step
    })
  }, [])

  const toggleCategory = useCallback((categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId) ? prev.filter(id => id !== categoryId) : [...prev, categoryId],
    )
    // The set of question pages may change, so start again from the first one.
    setActiveDomainIndex(0)
  }, [])

  const replaceCategories = useCallback((categoryIds: string[]) => {
    setSelectedCategories(categoryIds)
    setActiveDomainIndex(0)
  }, [])

  const setAnswer = useCallback((questionId: string, answer: Answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }))
  }, [])

  const setFollowUpAnswer = useCallback((questionId: string, answer: string) => {
    setFollowUpAnswers(prev => ({ ...prev, [questionId]: answer }))
  }, [])

  const updateReflection = useCallback((patch: Partial<ReflectionState>) => {
    setReflection(prev => ({ ...prev, ...patch }))
  }, [])

  const updateExpress = useCallback((patch: Partial<ExpressState>) => {
    setExpress(prev => ({ ...prev, ...patch }))
  }, [])

  return {
    // State
    mode,
    currentStep,
    currentStepIndex,
    funder,
    grantStage,
    selectedCategories,
    answers,
    followUpAnswers,
    activeDomainIndex,
    reflection,
    express,
    safeguards,
    steps: STEPS,

    // Worked out from the state above
    activeBranches,
    activeDomains,
    concerns,
    unanswered,

    // Actions
    setMode,
    nextStep,
    prevStep,
    setFunder,
    setGrantStage,
    toggleCategory,
    replaceCategories,
    setAnswer,
    setFollowUpAnswer,
    setActiveDomainIndex,
    updateReflection,
    updateExpress,
    setSafeguards,
  }
}
