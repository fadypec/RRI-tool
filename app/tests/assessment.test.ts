/**
 * Reference research profiles, run through the real question files.
 *
 * These are the "unit tests for the assessment logic" that the design decisions
 * call for: a change to the questions or the scoring that moves one of these
 * profiles to a different result will fail here before it reaches a researcher.
 *
 * Run with: npm test
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import {
  computeConcerns,
  getActiveDomains,
  unansweredQuestions,
} from '../src/lib/concerns.ts'
import type { Answers, DomainData, FollowUpAnswers } from '../src/lib/concerns.ts'
import { computeConcernLevel, computePreparedness } from '../src/lib/scoring.ts'
import { assembleTemplate } from '../src/lib/templateAssembly.ts'

const dataDir = path.join(import.meta.dirname, '..', 'src', 'data', 'questions')
const load = <T>(file: string): T => JSON.parse(readFileSync(path.join(dataDir, file), 'utf8')) as T

const DOMAINS: Record<string, DomainData> = {
  biological: load('phase3_biological.json'),
  synbio: load('phase3_synbio.json'),
  chemical: load('phase3_chemical.json'),
  technology: load('phase3_technology.json'),
  'info-hazard': load('phase3_infohazard.json'),
}

const CATEGORIES = load<{ items: { id: string; triggers: string[] }[] }[]>('phase2_categories.json')

function branchesFor(selected: string[]): string[] {
  const branches = new Set<string>()
  for (const group of CATEGORIES) {
    for (const item of group.items) {
      if (selected.includes(item.id)) item.triggers.forEach(t => branches.add(t))
    }
  }
  return Array.from(branches)
}

function assess(categories: string[], answers: Answers, followUps: FollowUpAnswers = {}) {
  const domains = getActiveDomains(DOMAINS, branchesFor(categories), categories)
  const concerns = computeConcerns(domains, answers, followUps)
  return {
    domains,
    concerns,
    level: computeConcernLevel(concerns),
    unanswered: unansweredQuestions(domains, answers, followUps),
  }
}

test('benign ecology project: no categories selected, no questions asked, low concern', () => {
  const result = assess([], {})
  assert.equal(result.domains.length, 0)
  assert.equal(result.concerns.length, 0)
  assert.equal(result.level, 'low')
  assert.equal(result.unanswered.length, 0)
})

test('skipping every question is reported as unanswered, not as "no concerns"', () => {
  const result = assess(['bio-pathogen', 'bio-gof', 'chem-synthesis'], {})
  assert.ok(result.unanswered.length >= 8, `expected the required questions to be listed, got ${result.unanswered.length}`)
  // Every Yes / No / Unsure question that is shown must be in the list.
  for (const domain of result.domains) {
    for (const q of domain.questions.filter(q => q.type === 'yes-no-unsure')) {
      assert.ok(result.unanswered.some(u => u.questionId === q.id), `${q.id} should be required`)
    }
  }
})

test('answering "no" throughout gives low concern with nothing unanswered', () => {
  const result = assess(['bio-agents', 'chem-synthesis'], {
    'bio-organism-hazard': ['hg1'],
    'bio-australia-group': 'no',
    'bio-method-transfer': 'no',
    'bio-protocol-hazard': 'no',
    'chem-controlled-lists': ['chem-none'],
    'chem-intermediates': 'no',
    'chem-route-adapt': 'no',
    'chem-novel-toxicity': 'no',
  })
  assert.equal(result.unanswered.length, 0)
  assert.equal(result.concerns.length, 0)
  assert.equal(result.level, 'low')
})

test('gain-of-function study on a Hazard Group 3 pathogen: significant', () => {
  const result = assess(['bio-pathogen', 'bio-gof'], {
    'bio-organism-hazard': ['hg3'],
    'bio-australia-group': 'yes',
    'bio-gof-categories': ['gof-transmissibility'],
    'bio-method-transfer': 'no',
    'bio-protocol-hazard': 'no',
  })
  assert.equal(result.unanswered.length, 0)
  assert.equal(result.level, 'significant')
  assert.ok(result.concerns.some(c => c.id === 'bio-gof'))
  assert.ok(result.concerns.every(c => c.source === 'affirmative'))
})

test('reconstituting an extinct agent is significant on its own', () => {
  const result = assess(['bio-gof'], {
    'bio-organism-hazard': ['hg2'],
    'bio-gof-categories': ['gof-reconstitute'],
    'bio-method-transfer': 'no',
    'bio-protocol-hazard': 'no',
  })
  assert.equal(result.level, 'significant')
  assert.equal(result.concerns[0].signal, 'significant', 'most serious concern is listed first')
})

test('a single Hazard Group 3 organism with nothing else: moderate', () => {
  const result = assess(['bio-tissue'], { 'bio-organism-hazard': ['hg3'] })
  assert.equal(result.level, 'moderate')
})

test('CWC Schedule 1 chemistry: significant', () => {
  const result = assess(['chem-precursors'], {
    'chem-controlled-lists': ['cwc-s1'],
    'chem-intermediates': 'no',
  })
  assert.equal(result.level, 'significant')
})

test('"unsure" answers alone never go above moderate, and stay out of the draft text', () => {
  const result = assess(['chem-synthesis', 'chem-dispersal'], {
    'chem-controlled-lists': ['chem-none'],
    'chem-intermediates': 'unsure',
    'chem-route-adapt': 'unsure',
    'chem-novel-toxicity': 'unsure',
    'chem-dispersal': 'unsure',
  })
  assert.equal(result.unanswered.length, 0)
  assert.ok(result.concerns.length >= 4)
  assert.ok(result.concerns.every(c => c.source === 'uncertain'))
  assert.equal(result.level, 'moderate')

  const draft = assembleTemplate({
    concernLevel: result.level,
    preparedness: 'not_addressed',
    concerns: result.concerns,
    selectedCategories: ['chem-synthesis', 'chem-dispersal'],
    activeBranches: ['chemical'],
  })
  for (const concern of result.concerns) {
    assert.ok(!draft.includes(concern.description), `"${concern.id}" came from an unsure answer and must not be stated in the draft`)
  }
})

test('one affirmative moderate concern plus an unsure moderate concern escalates to significant', () => {
  const result = assess(['chem-synthesis', 'chem-dispersal'], {
    'chem-controlled-lists': ['cwc-s3'],
    'chem-intermediates': 'no',
    'chem-route-adapt': 'unsure',
    'chem-novel-toxicity': 'no',
    'chem-dispersal': 'no',
  })
  assert.equal(result.level, 'significant')
})

test('synthetic biology: a follow-up is required once shown, and counts only while its question still applies', () => {
  const base: Answers = {
    'synbio-gof-overlap': 'no',
    'synbio-denovo': ['denovo-provider'],
    'synbio-pathogen-transfer': 'no',
  }

  const noFollowUp = assess(['bio-gm'], base)
  assert.deepEqual(noFollowUp.unanswered.map(u => u.questionId), ['synbio-denovo'], 'the follow-up needs an answer')

  const withYes = assess(['bio-gm'], base, { 'synbio-denovo': 'yes' })
  assert.equal(withYes.unanswered.length, 0)
  assert.ok(withYes.concerns.some(c => c.id === 'synbio-denovo-path'))
  assert.equal(withYes.level, 'significant')

  // The researcher changes their mind: no synthesis after all. The old follow-up answer must not linger.
  const changed = assess(['bio-gm'], { ...base, 'synbio-denovo': ['denovo-no'] }, { 'synbio-denovo': 'yes' })
  assert.ok(!changed.concerns.some(c => c.id === 'synbio-denovo-path'))
  assert.equal(changed.level, 'low')
})

test('answers to questions that are no longer shown are ignored', () => {
  // HG4 was answered while a biology category was ticked; the category is then unticked.
  const result = assess(['tech-quantum'], {
    'bio-organism-hazard': ['hg4'],
    'tech-quantum': ['quantum-none'],
  })
  assert.equal(result.concerns.length, 0)
  assert.equal(result.level, 'low')
})

test('every question the categories refer to exists in the question files', () => {
  const allIds = new Set(Object.values(DOMAINS).flatMap(d => d.questions.map(q => q.id)))
  const allCategories = CATEGORIES.flatMap(g => g.items.map(i => i.id))
  for (const category of allCategories) {
    const domains = getActiveDomains(DOMAINS, branchesFor([category]), [category])
    assert.ok(domains.length > 0, `category "${category}" leads to no questions`)
    for (const d of domains) for (const q of d.questions) assert.ok(allIds.has(q.id))
  }
})

test('preparedness', () => {
  assert.equal(computePreparedness({ oversight: [], mitigationSteps: [] }), 'not_addressed')
  assert.equal(computePreparedness({ oversight: ['none'], mitigationSteps: ['none'] }), 'not_addressed')
  assert.equal(computePreparedness({ oversight: ['unsure'], mitigationSteps: [] }), 'not_addressed')
  assert.equal(computePreparedness({ oversight: ['biosafety'], mitigationSteps: [] }), 'partial')
  assert.equal(computePreparedness({ oversight: [], mitigationSteps: ['collaborator-discussion'] }), 'partial')
  assert.equal(computePreparedness({ oversight: ['biosafety'], mitigationSteps: ['collaborator-discussion'] }), 'partial')
  assert.equal(computePreparedness({ oversight: ['biosafety'], mitigationSteps: ['risk-assessment'] }), 'well_managed')
})
