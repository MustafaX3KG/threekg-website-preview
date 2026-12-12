import type {CaseStudy} from '../caseStudy'
import {alxArabia} from './alxArabia'

// Fixture chapters by page slug, in chapter order. Each page is an HTML entry at work/<slug>/index.html.
export const caseStudyFixtures: Record<string, CaseStudy[]> = {
  'alx-arabia': [alxArabia],
}
