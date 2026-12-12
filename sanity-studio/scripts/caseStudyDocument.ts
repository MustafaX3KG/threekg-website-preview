import type {CaseStudy} from '../../react-site/src/data/caseStudy'

/** Returns the asset document id for a site-root-relative file path. */
export type Upload = (kind: 'image' | 'file', path: string) => Promise<string>

const ref = (id: string) => ({asset: {_type: 'reference', _ref: id}})

// Array members of inline object types need their _type; keyed by the array's field name.
const memberTypes: Record<string, string> = {
  credits: 'caseNote', personas: 'caseNote', competitors: 'caseNote', phases: 'caseNote', principles: 'caseNote', points: 'caseNote',
  facts: 'caseMetric', metrics: 'caseMetric', figures: 'caseMetric',
  media: 'caseMedia', iterations: 'caseMedia',
  groups: 'caseMediaGroup', pairs: 'caseComparePair', channels: 'caseChannel', breakdown: 'caseBreakdownRow', links: 'link',
}

async function convert(value: unknown, upload: Upload, field = ''): Promise<unknown> {
  if (Array.isArray(value)) {
    return Promise.all(value.map(async (item, index) => {
      const converted = await convert(item, upload, field)
      if (!converted || typeof converted !== 'object') return converted
      const type = (converted as {_type?: string})._type ?? memberTypes[field]
      return {_key: `${field}-${index}`, ...(type ? {_type: type} : {}), ...converted}
    }))
  }
  if (!value || typeof value !== 'object') return value
  const object = value as Record<string, unknown>
  if ('kind' in object && 'url' in object) {
    const {url, posterUrl, ...rest} = object as {url: string; posterUrl?: string; kind: string}
    return object.kind === 'video'
      ? {...rest, video: ref(await upload('file', url)), ...(posterUrl ? {poster: ref(await upload('image', posterUrl))} : {})}
      : {...rest, image: ref(await upload('image', url))}
  }
  const entries = await Promise.all(Object.entries(object).map(async ([key, item]) => [key, await convert(item, upload, key)] as const))
  return Object.fromEntries(entries)
}

/** Stable id per page slug and chapter, so a rerun finds the document it created. */
export const caseStudyId = (study: CaseStudy) => `caseStudy-${study.slug}-${study.chapterNumber}`

/** Converts a fixture chapter (query-result shape) into a `caseStudy` document (schema shape). */
export async function toCaseStudyDocument(study: CaseStudy, upload: Upload) {
  const {slug, ...rest} = study
  const content = (await convert(rest, upload)) as Record<string, unknown>
  return {_type: 'caseStudy', ...content, slug: {_type: 'slug', current: slug}, approval: 'preview'}
}
