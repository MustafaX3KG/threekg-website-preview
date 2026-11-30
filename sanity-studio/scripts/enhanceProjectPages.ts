import {readFile} from 'node:fs/promises'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {workProjects} from '../../react-site/src/data/work'

const client = getCliClient({apiVersion: '2026-11-29'})
const publicRoot = resolve(process.cwd(), '../react-site/public')

async function uploadImage(src: string, alt: string, key: string) {
  const absolutePath = resolve(publicRoot, src.replace(/^\//, ''))
  const asset = await client.assets.upload('image', await readFile(absolutePath), {
    filename: basename(absolutePath),
  })
  return {
    _type: 'image',
    _key: key,
    alt,
    asset: {_type: 'reference', _ref: asset._id},
  }
}

async function main() {
  const project = workProjects.find((item) => item.id === 'srnty')
  if (!project) throw new Error('SRNTY project data was not found')

  const gallery = await Promise.all(
    project.gallery.map((image, index) => uploadImage(image.src, image.alt, `srnty-gallery-${index + 1}`)),
  )

  await client.patch('project-srnty').set({
    subtitle: project.subtitle,
    overview: project.overview,
    clientName: project.clientName,
    year: project.year,
    market: project.market,
    scope: project.scope,
    challenge: project.challenge,
    solution: project.solution,
    impact: project.impact,
    gallery,
  }).commit()

  console.log('Updated SRNTY project page content and gallery')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
