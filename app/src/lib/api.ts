/**
 * Client for the two optional AI checks.
 *
 * Both call POST /api/analyze on this site's own server, which passes the text
 * to the Anthropic API. The API key never touches the browser. The server only
 * ever returns ids from fixed lists (plus one sentence of reasoning for the
 * classification), and this file checks the reply again before using it.
 */

import type { MisuseAnalysis, MisuseMatch } from '@/types/assessment'

export interface ClassifyResult {
  categories: string[]
  confidence: 'high' | 'medium' | 'low'
  reasoning: string
}

const RISK_LEVELS = ['low', 'moderate', 'significant'] as const

async function callApi(task: 'classify' | 'misuse', text: string): Promise<unknown> {
  let res: Response
  try {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, text }),
    })
  } catch {
    throw new Error('Could not reach the analysis service. Check your connection and try again.')
  }

  const data: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `The analysis service returned an error (${res.status}).`
    throw new Error(message)
  }

  const result = data && typeof data === 'object' ? (data as { result?: unknown }).result : null
  if (!result || typeof result !== 'object') {
    throw new Error('The analysis came back in a form the tool could not read. Please try again.')
  }
  return result
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
}

/** Classify a research description into activity/material categories. */
export async function classifyResearch(
  description: string,
  knownCategoryIds: string[],
): Promise<ClassifyResult> {
  const raw = (await callApi('classify', description)) as Record<string, unknown>
  const known = new Set(knownCategoryIds)
  const categories = Array.from(new Set(stringList(raw.categories).filter(id => known.has(id))))
  const confidence = raw.confidence === 'high' || raw.confidence === 'low' ? raw.confidence : 'medium'
  const reasoning = typeof raw.reasoning === 'string' ? raw.reasoning.slice(0, 400) : ''
  return { categories, confidence, reasoning }
}

/** Match the researcher's own misuse concerns to the tool's fixed list of misuse categories. */
export async function classifyMisuseConcerns(
  text: string,
  knownCategoryIds: string[],
): Promise<MisuseAnalysis> {
  const raw = (await callApi('misuse', text)) as Record<string, unknown>
  const known = new Set(knownCategoryIds)

  const matched: MisuseMatch[] = []
  const seen = new Set<string>()
  if (Array.isArray(raw.concerns)) {
    for (const item of raw.concerns) {
      if (!item || typeof item !== 'object') continue
      const { category, risk_level } = item as { category?: unknown; risk_level?: unknown }
      if (typeof category !== 'string' || !known.has(category) || seen.has(category)) continue
      const riskLevel = RISK_LEVELS.find(level => level === risk_level) ?? 'moderate'
      seen.add(category)
      matched.push({ category, riskLevel })
    }
  }

  const alsoConsider = Array.from(
    new Set(stringList(raw.additional_categories).filter(id => known.has(id) && !seen.has(id))),
  )

  return { matched, alsoConsider }
}
