import type { DomainBranch } from '@/types/assessment'
import type { DomainData } from '@/lib/concerns'

import categories from '@/data/questions/phase2_categories.json'
import biologicalData from '@/data/questions/phase3_biological.json'
import synbioData from '@/data/questions/phase3_synbio.json'
import chemicalData from '@/data/questions/phase3_chemical.json'
import technologyData from '@/data/questions/phase3_technology.json'
import infohazardData from '@/data/questions/phase3_infohazard.json'

/** The question sets, keyed by the domain branch that switches each one on. */
export const DOMAIN_DATA: Record<string, DomainData> = {
  biological: biologicalData as DomainData,
  synbio: synbioData as DomainData,
  chemical: chemicalData as DomainData,
  technology: technologyData as DomainData,
  'info-hazard': infohazardData as DomainData,
}

/** Every activity category id the tool knows about. */
export const ALL_CATEGORY_IDS: string[] = categories.flatMap(group => group.items.map(item => item.id))

/** The domain branches switched on by a set of activity categories, in a stable order. */
export function branchesForCategories(selectedCategories: string[]): DomainBranch[] {
  const branches = new Set<DomainBranch>()
  for (const group of categories) {
    for (const item of group.items) {
      if (selectedCategories.includes(item.id)) {
        for (const trigger of item.triggers) branches.add(trigger as DomainBranch)
      }
    }
  }
  return Array.from(branches)
}
