// Migrates the ALX Arabia fixture chapters into Sanity as DRAFT `caseStudy` documents.
// Drafts are invisible to the public site (it reads published content from the CDN), so running
// this changes nothing live. Publish from the Studio only after the creative direction is approved.
//
// Safe to rerun: a chapter whose document already exists (draft or published) is skipped before any
// upload, and the write is createIfNotExists, so editorial changes in the Studio are never overwritten.
//
//   cd sanity-studio && npx sanity exec scripts/seedAlxCaseStudy.ts --with-user-token
//   Add `-- --dry` to print the documents without uploading or writing anything.
import {readFile} from 'node:fs/promises'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {caseStudyFixtures} from '../../react-site/src/data/caseStudies'
import {caseStudyId, toCaseStudyDocument} from './caseStudyDocument'

const client = getCliClient({apiVersion: '2026-11-29'})
const publicRoot = resolve(process.cwd(), '../react-site/public')
const uploads = new Map<string, Promise<string>>()
const dryRun = process.argv.includes('--dry')

function upload(kind: 'image' | 'file', path: string) {
  if (!uploads.has(path)) {
    const absolutePath = resolve(publicRoot, path)
    // Sanity stores assets by content hash, so re-uploading an identical file returns the same asset.
    uploads.set(path, dryRun ? readFile(absolutePath).then(() => `dry-${kind}-${basename(path)}`) : readFile(absolutePath).then((data) => client.assets.upload(kind, data, {filename: basename(absolutePath)})).then((asset) => asset._id))
  }
  return uploads.get(path)!
}

async function main() {
  for (const study of caseStudyFixtures['alx-arabia']) {
    const _id = caseStudyId(study)
    if (dryRun) {
      console.log(JSON.stringify({_id: `drafts.${_id}`, ...(await toCaseStudyDocument(study, upload))}, null, 2))
      continue
    }
    const existing = await client.fetch<string[]>('*[_id in $ids]._id', {ids: [_id, `drafts.${_id}`]})
    if (existing.length) {
      console.log(`Skipped ${_id}: ${existing.join(' and ')} already exist${existing.length > 1 ? '' : 's'}. Edit it in the Studio.`)
      continue
    }
    await client.createIfNotExists({_id: `drafts.${_id}`, ...(await toCaseStudyDocument(study, upload))})
    console.log(`Draft ${_id} created with ${uploads.size} assets. Review it in the Studio before publishing.`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
