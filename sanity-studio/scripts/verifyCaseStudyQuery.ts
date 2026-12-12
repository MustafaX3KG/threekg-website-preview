// Offline check of the CMS path (no network, no writes):
//   1. every fixture chapter converts into a document whose fields all exist in the Studio schema;
//   2. the site's GROQ query, run over those documents, returns everything the fixture holds,
//      with chapters in order — i.e. the page renders from Sanity exactly as it does from the fixture.
//
//   cd sanity-studio && npx sanity exec scripts/verifyCaseStudyQuery.ts
import {createSchema} from 'sanity'
import {evaluate, parse} from 'groq-js'
import {caseStudyQuery} from '../../react-site/src/data/caseStudy'
import {caseStudyFixtures} from '../../react-site/src/data/caseStudies'
import {schemaTypes} from '../schemaTypes'
import {caseStudyId, toCaseStudyDocument} from './caseStudyDocument'

type Json = Record<string, unknown>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SchemaType = any
const schema = createSchema({name: 'check', types: schemaTypes})
const errors: string[] = []

// 1. Every key in the document is a field of its schema type.
function checkShape(value: unknown, type: SchemaType, path: string) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const member = type.of.find((m: SchemaType) => m.name === (item as Json)?._type) ?? (!(item as Json)?._type && type.of.length === 1 ? type.of[0] : undefined)
      if (!member) errors.push(`${path}[${index}]: _type "${(item as Json)?._type}" is not allowed here`)
      else checkShape(item, member, `${path}[${index}]`)
    })
    return
  }
  if (!value || typeof value !== 'object' || !type.fields) return
  for (const [key, item] of Object.entries(value as Json)) {
    if (key.startsWith('_')) continue
    const field = type.fields.find((f: SchemaType) => f.name === key)
    if (!field) errors.push(`${path}.${key}: no such field on ${type.name}`)
    else checkShape(item, field.type, `${path}.${key}`)
  }
}

// 2. Everything the fixture holds is in the query result (extra keys such as _key are fine).
function checkSubset(expected: unknown, actual: unknown, path: string) {
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return void errors.push(`${path}: expected ${expected.length} items, got ${JSON.stringify(actual)?.slice(0, 80)}`)
    return expected.forEach((item, index) => checkSubset(item, actual[index], `${path}[${index}]`))
  }
  if (expected && typeof expected === 'object') {
    if (!actual || typeof actual !== 'object') return void errors.push(`${path}: missing`)
    return Object.entries(expected).forEach(([key, item]) => checkSubset(item, (actual as Json)[key], `${path}.${key}`))
  }
  if (expected !== actual) errors.push(`${path}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
}

async function main() {
  for (const [slug, chapters] of Object.entries(caseStudyFixtures)) {
    const assets = new Map<string, Json>()
    // Stand-in for asset uploads: the asset's CDN url is the fixture path, so results compare 1:1.
    const upload = async (kind: 'image' | 'file', path: string) => {
      if (!assets.has(path)) assets.set(path, {_id: `${kind}-${assets.size}`, _type: kind === 'image' ? 'sanity.imageAsset' : 'sanity.fileAsset', url: path})
      return assets.get(path)!._id as string
    }
    const documents = await Promise.all(chapters.map(async (study) => ({_id: caseStudyId(study), ...(await toCaseStudyDocument(study, upload))})))
    documents.forEach((document) => checkShape(document, schema.get('caseStudy'), document._id))
    // Reversed and mixed with an unrelated page, to prove the query filters and orders.
    const dataset: Json[] = [...documents.reverse(), {_id: 'other', _type: 'caseStudy', slug: {current: 'other'}, chapterNumber: '01'}, ...assets.values()]
    const result = await (await evaluate(parse(caseStudyQuery), {dataset, params: {slug}})).get()
    checkSubset(chapters.map((chapter) => ({...chapter, approval: 'preview'})), result, slug)
    console.log(`${slug}: ${chapters.length} chapter(s), ${documents.reduce((n, d) => n + ((d as Json).sections as unknown[]).length, 0)} sections, ${assets.size} assets`)
  }
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exit(1)
  }
  console.log('OK: documents match the schema and the query returns the fixture content.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
