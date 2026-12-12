// Imports a local exhibition fixture into Sanity as a DRAFT ONLY. Never publishes, never overwrites.
//
//   Dry run (default, no network writes):  npx sanity exec scripts/importExhibitionDraft.ts --with-user-token -- fasahet-somaya
//   Write the draft after approval:        npx sanity exec scripts/importExhibitionDraft.ts --with-user-token -- fasahet-somaya --write
//
// Safety: it stops if a draft or a published document with this id already exists, so editorial changes
// made in the Studio are never replaced. The document is created with createIfNotExists, as drafts.<id>,
// so it stays invisible to the public CDN (which serves published documents only) until someone publishes it.
import {readFile} from 'node:fs/promises'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {exhibitionFixtures} from '../../react-site/src/data/exhibitions'
import type {ExMedia} from '../../react-site/src/data/exhibition'

const args = process.argv.slice(2).filter((arg) => arg !== '--')
const slug = args.find((arg) => !arg.startsWith('--')) ?? 'fasahet-somaya'
const write = args.includes('--write')
const fixture = exhibitionFixtures[slug]
if (!fixture) throw new Error(`No fixture for "${slug}". Known: ${Object.keys(exhibitionFixtures).join(', ')}`)

const client = getCliClient({apiVersion: '2026-11-29'})
const publicRoot = resolve(process.cwd(), '../react-site/public')
const documentId = `caseExhibition-${slug}`
const uploads = new Map<string, Promise<string>>()
let planned = 0

// Inline array objects need a _type in Sanity; the fixture leaves it implicit.
const itemTypes: Record<string, string> = {
  figures: 'exFigure',
  elements: 'exElement',
  dishes: 'exDish',
  periods: 'exPeriod',
  timeline: 'exTimelineItem',
  credits: 'exCredit',
  press: 'exPress',
  steps: 'exStep',
}

function upload(path: string, type: 'image' | 'file') {
  if (/^https?:/.test(path)) throw new Error(`Remote media is not imported automatically: ${path}`)
  const key = `${type}:${path}`
  if (!uploads.has(key)) {
    planned += 1
    uploads.set(
      key,
      (async () => {
        const absolute = resolve(publicRoot, path.replace(/^\//, ''))
        const data = await readFile(absolute) // also proves the file exists in a dry run
        if (!write) return `dry-run:${path}`
        const asset = await client.assets.upload(type, data, {filename: basename(absolute)})
        console.log(`Uploaded ${path}`)
        return asset._id
      })(),
    )
  }
  return uploads.get(key)!
}

const ref = (id: string) => ({_type: 'reference', _ref: id})

async function toMedia(item: ExMedia, _key?: string) {
  const {url, posterUrl, width, height, kind, ...rest} = item
  const out: Record<string, unknown> = {_type: 'exMedia', ...(_key ? {_key} : {}), kind, ...rest}
  if (kind === 'image') out.image = {_type: 'image', asset: ref(await upload(url, 'image'))}
  else {
    out.file = {_type: 'file', asset: ref(await upload(url, 'file'))}
    out.width = width
    out.height = height
  }
  if (posterUrl) out.poster = {_type: 'image', asset: ref(await upload(posterUrl, 'image'))}
  return out
}

const isMedia = (value: unknown): value is ExMedia =>
  typeof value === 'object' && value !== null && 'kind' in value && 'url' in value

async function convert(value: unknown, field = '', index?: number): Promise<unknown> {
  if (Array.isArray(value)) return Promise.all(value.map((item, i) => convert(item, field, i)))
  if (isMedia(value)) return toMedia(value, index === undefined ? undefined : `${field}-${index}`)
  if (typeof value !== 'object' || value === null) return value
  const out: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) out[key] = await convert(child, key)
  // Objects inside arrays: give them a stable key and, for inline types, their _type.
  if (index !== undefined && itemTypes[field] && !('_key' in out)) {
    out._key = `${field}-${index}`
    out._type = itemTypes[field]
  }
  return out
}

async function main() {
  const existing = await client.fetch<string[]>(`*[_id in [$id, "drafts." + $id]]._id`, {id: documentId})
  if (existing.length) {
    console.log(`Stopped: ${existing.join(' and ')} already exists. Nothing was changed.`)
    console.log('Edit it in the Studio, or delete it there deliberately before importing again.')
    return
  }

  const {slug: fixtureSlug, seo, sections, ...rest} = fixture
  const document = {
    _id: `drafts.${documentId}`,
    _type: 'caseExhibition',
    ...rest,
    approval: 'preview', // never imported as approved
    slug: {_type: 'slug', current: fixtureSlug},
    seo: seo && {
      title: seo.title,
      description: seo.description,
      ...(seo.imageUrl ? {image: {_type: 'image', asset: ref(await upload(seo.imageUrl, 'image'))}} : {}),
    },
    sections: (await convert(sections)) as unknown[],
  }

  if (!write) {
    console.log(`Dry run: ${planned} local files found, ${document.sections.length} sections mapped for drafts.${documentId}.`)
    console.log('Nothing was uploaded or written. Re-run with --write after creative approval.')
    return
  }

  await client.createIfNotExists(document)
  console.log(`Created drafts.${documentId}. It is unpublished: review it in the Studio before anyone publishes.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
