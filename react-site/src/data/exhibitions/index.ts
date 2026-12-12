import type {Exhibition} from '../exhibition'
import {fasahetSomaya} from './fasahetSomaya'

// Fixtures by page slug: review content before the Sanity draft is approved, and the build-time SEO fallback.
export const exhibitionFixtures: Record<string, Exhibition> = {
  [fasahetSomaya.slug]: fasahetSomaya,
}
