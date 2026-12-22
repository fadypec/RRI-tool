import type { Step } from '@/types/assessment'

/** The name of each step, as shown in the progress list and the browser tab. */
export const STEP_LABELS: Record<Step, string> = {
  welcome: 'Welcome',
  context: 'Context',
  'research-profile': 'Research profile',
  'deep-dive': 'Deep dive',
  reflection: 'Reflection',
  safeguards: 'Safeguards',
  results: 'Results',
}

export const SITE_NAME = 'RRI STEER'
