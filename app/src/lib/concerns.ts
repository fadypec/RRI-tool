import type { Concern, SignalLevel } from '../types/assessment'

/**
 * The rules that turn questionnaire answers into concerns.
 *
 * Kept free of React and of the question files themselves so that the tests in
 * app/tests/ can run them directly: every function here takes the questions as
 * an argument.
 */

export type Answer = string | string[]
export type Answers = Record<string, Answer>
export type FollowUpAnswers = Record<string, string>

export interface SignalRuleData {
  when: string
  signal: string
  concernId: string
  concernTitle: string
  concernDescription: string
  templateBlocks: string[]
}

export interface QuestionData {
  id: string
  text: string
  helpText?: string
  type: string
  options?: { id: string; label: string; signal: string }[]
  signals: SignalRuleData[]
  followUp?: {
    condition: string
    text: string
    type: string
    signals?: SignalRuleData[]
  }
}

export interface DomainData {
  id: string
  title: string
  description: string
  questions: QuestionData[]
}

/** Which questions each activity category switches on. */
export const CATEGORY_TO_QUESTIONS: Record<string, string[]> = {
  // Bio categories → biological domain questions
  'bio-agents': ['bio-organism-hazard', 'bio-australia-group', 'bio-method-transfer', 'bio-protocol-hazard'],
  'bio-pathogen': ['bio-organism-hazard', 'bio-australia-group', 'bio-gof-categories', 'bio-method-transfer', 'bio-protocol-hazard'],
  'bio-gof': ['bio-organism-hazard', 'bio-gof-categories', 'bio-method-transfer', 'bio-protocol-hazard'],
  'bio-tissue': ['bio-organism-hazard'],
  // Synbio categories
  'bio-gm': ['synbio-capability', 'synbio-gof-overlap', 'synbio-denovo', 'synbio-pathogen-transfer'],
  'bio-denovo': ['synbio-capability', 'synbio-denovo', 'synbio-pathogen-transfer'],
  // Chemical categories
  'chem-synthesis': ['chem-controlled-lists', 'chem-intermediates', 'chem-route-adapt', 'chem-novel-toxicity'],
  'chem-precursors': ['chem-controlled-lists', 'chem-intermediates'],
  'chem-toxic': ['chem-controlled-lists', 'chem-novel-toxicity'],
  'chem-dispersal': ['chem-dispersal'],
  'chem-explosives': ['chem-controlled-lists', 'chem-novel-toxicity'],
  // Tech categories → specific tech questions
  'tech-ai': ['tech-weapons', 'tech-ai-misuse'],
  'tech-robotics': ['tech-weapons', 'tech-robotics'],
  'tech-dualuse-equip': ['tech-wassenaar', 'tech-weapons'],
  'tech-nuclear': ['tech-wassenaar', 'tech-weapons'],
  'tech-materials': ['tech-wassenaar', 'tech-materials'],
  'tech-quantum': ['tech-quantum'],
  'tech-surveillance': ['tech-weapons', 'tech-surveillance'],
  'tech-cyber': ['tech-cyber'],
  'tech-info-hazard': ['info-roadmap', 'info-barrier', 'info-restricted-pub'],
  // Cross-cutting
  'cross-intl': ['tech-wassenaar'],
  'cross-military': ['tech-weapons'],
  'cross-publication': ['info-roadmap', 'info-barrier', 'info-restricted-pub'],
}

/** An option that means "none of these apply". */
function isNoneOption(optionId: string): boolean {
  return optionId.endsWith('-none') || optionId.endsWith('-no') || optionId.endsWith('-na')
}

/** True when a multi-select answer contains at least one option that is not a "none" option. */
function hasSubstantiveSelection(answer: Answer | undefined): boolean {
  return Array.isArray(answer) && answer.length > 0 && !answer.every(isNoneOption)
}

/**
 * The question pages to show: the domains switched on by the chosen categories,
 * each cut down to the questions those categories call for.
 */
export function getActiveDomains(
  allDomains: Record<string, DomainData>,
  activeBranches: string[],
  selectedCategories: string[],
): DomainData[] {
  const wanted = new Set<string>()
  for (const category of selectedCategories) {
    for (const questionId of CATEGORY_TO_QUESTIONS[category] ?? []) wanted.add(questionId)
  }

  const domains: DomainData[] = []
  for (const branch of activeBranches) {
    const domain = allDomains[branch]
    if (!domain) continue
    const questions = domain.questions.filter(q => wanted.has(q.id))
    if (questions.length > 0) domains.push({ ...domain, questions })
  }
  return domains
}

/** Whether a question's follow-up should be on screen, given the answer to the question. */
export function followUpApplies(question: QuestionData, answer: Answer | undefined): boolean {
  const followUp = question.followUp
  if (!followUp) return false
  if (followUp.condition === 'yes') return answer === 'yes'
  if (followUp.condition === 'unsure') return answer === 'unsure'
  if (followUp.condition === 'any-selected') return hasSubstantiveSelection(answer)
  return false
}

/**
 * Whether a question has to be answered before a result is shown.
 *
 * Yes / No / Unsure questions always do: "Unsure" covers every case. A tick-list
 * does when it offers a way to say "none of these" (or, for containment level,
 * "not sure"); a tick-list without one can honestly be left empty. Free-text
 * questions are optional notes.
 */
export function isRequired(question: QuestionData): boolean {
  if (question.type === 'yes-no-unsure') return true
  if (question.type === 'multi-select') {
    const options = question.options ?? []
    return options.some(o => isNoneOption(o.id) || o.signal === 'none')
  }
  return false
}

/** Whether a required question (or its follow-up, when shown) still lacks an answer. */
export function isUnanswered(
  question: QuestionData,
  answers: Answers,
  followUpAnswers: FollowUpAnswers,
): boolean {
  const answer = answers[question.id]
  if (isRequired(question)) {
    if (question.type === 'multi-select') {
      if (!Array.isArray(answer) || answer.length === 0) return true
    } else if (!answer) {
      return true
    }
  }
  if (
    followUpApplies(question, answer) &&
    question.followUp?.type === 'yes-no-unsure' &&
    !followUpAnswers[question.id]
  ) {
    return true
  }
  return false
}

/** The questions in these domains that still need an answer. */
export function unansweredQuestions(
  domains: DomainData[],
  answers: Answers,
  followUpAnswers: FollowUpAnswers,
): { domainId: string; questionId: string }[] {
  const missing: { domainId: string; questionId: string }[] = []
  for (const domain of domains) {
    for (const question of domain.questions) {
      if (isUnanswered(question, answers, followUpAnswers)) {
        missing.push({ domainId: domain.id, questionId: question.id })
      }
    }
  }
  return missing
}

/** Turn the answers to the active questions into a list of concerns, most serious first. */
export function computeConcerns(
  domains: DomainData[],
  answers: Answers,
  followUpAnswers: FollowUpAnswers,
): Concern[] {
  const concerns: Concern[] = []
  const seenIds = new Set<string>()

  const add = (rule: SignalRuleData, uncertain: boolean) => {
    if (seenIds.has(rule.concernId)) return
    seenIds.add(rule.concernId)
    concerns.push({
      id: rule.concernId,
      signal: rule.signal as SignalLevel,
      title: rule.concernTitle,
      description: rule.concernDescription,
      templateBlocks: rule.templateBlocks,
      source: uncertain ? 'uncertain' : 'affirmative',
    })
  }

  for (const domain of domains) {
    for (const question of domain.questions) {
      const answer = answers[question.id]
      if (!answer || (Array.isArray(answer) && answer.length === 0)) continue

      for (const rule of question.signals) {
        let matches = false
        if (rule.when === 'any-selected') {
          matches = hasSubstantiveSelection(answer)
        } else if (typeof answer === 'string') {
          matches = answer === rule.when
        } else {
          matches = answer.includes(rule.when)
        }
        if (!matches) continue

        // "Unsure" answers are advisory: they are shown to the researcher but
        // never count as an affirmative statement about the research.
        const uncertain =
          answer === 'unsure' || rule.when === 'unsure' || rule.concernId.endsWith('-unsure')
        add(rule, uncertain)
      }

      // A follow-up only counts while the answer that reveals it still stands.
      const followUpAnswer = followUpAnswers[question.id]
      if (followUpAnswer && question.followUp?.signals && followUpApplies(question, answer)) {
        for (const rule of question.followUp.signals) {
          if (followUpAnswer !== rule.when) continue
          add(rule, followUpAnswer === 'unsure' || rule.concernId.endsWith('-unsure'))
        }
      }
    }
  }

  const order: Record<string, number> = { significant: 0, moderate: 1, note: 2, none: 3 }
  concerns.sort((a, b) => (order[a.signal] ?? 3) - (order[b.signal] ?? 3))
  return concerns
}
