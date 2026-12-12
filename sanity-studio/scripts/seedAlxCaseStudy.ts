// Migrates the ALX Arabia preview fixture into Sanity as a DRAFT `caseStudy` document.
// Drafts are invisible to the public site (it reads published content from the CDN), so running
// this changes nothing live. Publish from the Studio only after the creative direction is approved.
//
//   cd sanity-studio && npx sanity exec scripts/seedAlxCaseStudy.ts --with-user-token
//   Add `-- --dry` to print the document without uploading or writing anything.
import {readFile} from 'node:fs/promises'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {alxArabia} from '../../react-site/src/data/caseStudies/alxArabia'

const client = getCliClient({apiVersion: '2026-11-29'})
const publicRoot = resolve(process.cwd(), '../react-site/public')
const uploads = new Map<string, Promise<string>>()
const dryRun = process.argv.includes('--dry')

function upload(kind: 'image' | 'file', path: string) {
  if (!uploads.has(path)) {
    const absolutePath = resolve(publicRoot, path)
    uploads.set(path, dryRun ? readFile(absolutePath).then(() => `dry-${kind}-${basename(path)}`) : readFile(absolutePath).then((data) => client.assets.upload(kind, data, {filename: basename(absolutePath)})).then((asset) => asset._id))
  }
  return uploads.get(path)!
}

const ref = (id: string) => ({asset: {_type: 'reference', _ref: id}})

// Array members of inline object types need their _type; keyed by the array's field name.
const memberTypes: Record<string, string> = {
  credits: 'caseNote', personas: 'caseNote', competitors: 'caseNote', phases: 'caseNote', principles: 'caseNote', points: 'caseNote',
  facts: 'caseMetric', metrics: 'caseMetric', figures: 'caseMetric',
  media: 'caseMedia', iterations: 'caseMedia',
  groups: 'caseMediaGroup', pairs: 'caseComparePair', channels: 'caseChannel', breakdown: 'caseBreakdownRow', links: 'link',
}

async function convert(value: unknown, field = ''): Promise<unknown> {
  if (Array.isArray(value)) {
    return Promise.all(value.map(async (item, index) => {
      const converted = await convert(item, field)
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
  const entries = await Promise.all(Object.entries(object).map(async ([key, item]) => [key, await convert(item, key)] as const))
  return Object.fromEntries(entries)
}

async function main() {
  const {slug, ...study} = alxArabia
  const content = (await convert(study)) as Record<string, unknown>
  const document = {
    _id: 'drafts.caseStudy-alx-arabia',
    _type: 'caseStudy',
    ...content,
    slug: {_type: 'slug', current: slug},
    approval: 'preview',
  }
  if (dryRun) {
    console.log(JSON.stringify(document, null, 2))
    return
  }
  await client.createOrReplace(document)
  console.log(`Draft caseStudy-alx-arabia written with ${uploads.size} assets. Review it in the Studio before publishing.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
