import {readFile} from 'node:fs/promises'
import {basename, extname, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {clientSectors} from '../../react-site/src/data/clients'
import {workProjects} from '../../react-site/src/data/work'

const client = getCliClient({apiVersion: '2026-11-29'})
const publicRoot = resolve(process.cwd(), '../react-site/public')
const assetCache = new Map<string, Promise<string>>()

const disciplines = [
  {name: 'Brand', category: 'brand', services: ['Brand strategy', 'Positioning', 'Brand architecture', 'Naming', 'Verbal identity', 'Visual identity systems', 'Brand guidelines & rollout']},
  {name: 'Design', category: 'design', services: ['Graphic design', 'Editorial design', 'Report design', 'Publications', 'Company profiles', 'Presentation systems', 'Packaging design']},
  {name: 'Campaigns', category: 'campaigns', services: ['Campaign strategy', 'Creative concepts', 'Launch campaigns', 'Integrated campaigns', 'Content strategy', 'Social media', 'Media planning & buying']},
  {name: 'Production', category: 'production', services: ['Film production', 'Video production', 'Photography', 'Product & catalogue photography', 'Food styling', 'Motion graphics', 'Post-production']},
  {name: 'Tech', category: 'tech', services: ['Website design', 'UX/UI', 'Web development', 'Microsites', 'Digital catalogues', 'Digital platforms']},
  {name: 'Xperience', category: 'xperience', services: ['Strategic gifting', 'BTL & activations', '3D design & printing', 'Object design', 'Environmental branding', 'Wayfinding', 'Interior branding']},
]

const navigation = [
  {label: 'Studio', href: '#studio'},
  {label: 'Services', href: '#services'},
  {label: 'Work', href: '#work'},
  {label: 'Clients', href: '#clients'},
  {label: 'Contact', href: '#contact'},
]

function key(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
}

function link(label: string, href: string) {
  return {_type: 'link', _key: key(`${label}-${href}`), label, href, newTab: href.startsWith('http')}
}

async function uploadAsset(relativePath: string, type: 'image' | 'file' = 'image') {
  const normalized = relativePath.replace(/^\//, '')
  const cacheKey = `${type}:${normalized}`
  const cached = assetCache.get(cacheKey)
  if (cached) return cached

  const upload = (async () => {
    const absolutePath = resolve(publicRoot, normalized)
    const data = await readFile(absolutePath)
    const asset = await client.assets.upload(type, data, {filename: basename(absolutePath)})
    console.log(`Uploaded ${normalized}`)
    return asset._id
  })()

  assetCache.set(cacheKey, upload)
  return upload
}

async function image(relativePath: string, alt: string, objectKey?: string) {
  const assetId = await uploadAsset(relativePath, 'image')
  return {
    _type: 'imageWithAlt',
    ...(objectKey ? {_key: objectKey} : {}),
    alt,
    asset: {_type: 'reference', _ref: assetId},
  }
}

async function file(relativePath: string) {
  const assetId = await uploadAsset(relativePath, 'file')
  return {_type: 'file', asset: {_type: 'reference', _ref: assetId}}
}

async function seedSettings() {
  await client.createOrReplace({
    _id: 'siteSettings',
    _type: 'siteSettings',
    siteTitle: '3KG',
    brandMark: await image('assets/brand/3kg-mark.png', '3KG'),
    navigation: navigation.map((item) => link(item.label, item.href)),
    menuHeading: 'Explore 3KG',
    contactLabel: '(get in touch)',
    contactHeading: 'Start a conversation ↗',
    contactUrl: 'https://threekg.com',
    footerLinks: [link('Work ↗', '#work'), link('What we do ↗', '#services'), link('Back to top ↑', '#top')],
    copyright: '© 2026 3KG',
  })
}

async function seedHomepage() {
  await client.createOrReplace({
    _id: 'homepage',
    _type: 'homepage',
    internalTitle: '3KG Homepage',
    sections: ['hero', 'about', 'disciplines', 'work', 'clients'].map((sectionType) => ({
      _key: sectionType,
      _type: 'sectionReference',
      sectionType,
      hidden: false,
    })),
    heroSlides: [
      {
        _key: 'strategy-first',
        _type: 'heroSlide',
        heading: 'Strategy first. Impact always.',
        video: await file('assets/brand/motion/hero-wide.mp4'),
        poster: await image('assets/brand/motion/hero-wide-poster.webp', '3KG brand film'),
        primaryLink: link('Meet 3KG ↓', '#studio'),
        secondaryLink: link('Explore our work ↗', '#work'),
      },
      {
        _key: 'srnty-hotels',
        _type: 'heroSlide',
        heading: 'Strategy first. Impact always.',
        poster: await image('assets/profile/srnty-goldenhour.webp', 'SRNTY Hotels brand identity'),
        primaryLink: link('Meet 3KG ↓', '#studio'),
        secondaryLink: link('Explore our work ↗', '#work'),
      },
      {
        _key: 'americana-recipes',
        _type: 'heroSlide',
        heading: 'Strategy first. Impact always.',
        poster: await image('assets/profile/zinger_04.webp', 'Americana recipe film'),
        primaryLink: link('Meet 3KG ↓', '#studio'),
        secondaryLink: link('Explore our work ↗', '#work'),
      },
    ],
    about: {
      _type: 'object',
      label: 'About us',
      heading: 'Hello, we are Three Kilograms.',
      italicWord: 'Kilograms.',
      paragraphs: [
        'Great brands aren’t manufactured. They’re born, nurtured, and grown.',
        'At 3KG, we treat every brand like a living idea; one that deserves attention, care, and bold thinking to reach its full potential.',
        'We build brands through a combination of strategic thinking, creative campaigns, and integrated execution.',
      ],
      link: link('Meet the people behind 3KG ↗', '#team'),
    },
    disciplinesHeading: 'Six connected disciplines.',
    selectedWorkHeading: 'Selected work.',
    clientsHeading: 'Clients.',
    teamHeading: 'The people behind 3KG.',
    teamPhoto: await image('assets/team/team-breakfast.webp', 'Seven people gathered around a breakfast table'),
  })
}

async function seedDisciplines() {
  for (const [index, discipline] of disciplines.entries()) {
    await client.createOrReplace({
      _id: `discipline-${discipline.category}`,
      _type: 'discipline',
      ...discipline,
      order: index + 1,
    })
  }
}

async function seedProjects() {
  for (const [index, project] of workProjects.entries()) {
    const gallery = []
    for (const [galleryIndex, galleryImage] of project.gallery.entries()) {
      gallery.push(await image(galleryImage.src, galleryImage.alt, `${project.id}-gallery-${galleryIndex + 1}`))
    }

    await client.createOrReplace({
      _id: `project-${project.id}`,
      _type: 'project',
      title: project.title,
      slug: {_type: 'slug', current: project.id},
      category: project.category,
      featured: index < 6 || project.category === 'selected-work',
      order: index + 1,
      coverImage: await image(project.image.src, project.image.alt),
      ...(project.logo ? {clientLogo: await image(project.logo, `${project.title} logo`)} : {}),
      tags: [...project.tags],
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
    })
    console.log(`Created project ${project.title}`)
  }
}

async function seedClients() {
  for (const [sectorIndex, sector] of clientSectors.entries()) {
    const clients = []
    for (const [clientIndex, item] of sector.clients.entries()) {
      clients.push({
        _type: 'client',
        _key: `${key(item.name)}-${clientIndex + 1}`,
        name: item.name,
        logo: await image(item.logo, `${item.name} logo`),
      })
    }
    await client.createOrReplace({
      _id: `client-sector-${key(sector.sector)}`,
      _type: 'clientSector',
      name: sector.sector,
      order: sectorIndex + 1,
      clients,
    })
    console.log(`Created client sector ${sector.sector}`)
  }
}

async function seedTeam() {
  for (let index = 0; index < 7; index += 1) {
    await client.createOrReplace({
      _id: `team-member-${index + 1}`,
      _type: 'teamMember',
      name: 'Name',
      specialty: 'Specialty',
      order: index + 1,
    })
  }
}

async function main() {
  console.log(`Seeding project ${client.config().projectId} / ${client.config().dataset}`)
  await seedSettings()
  await seedHomepage()
  await seedDisciplines()
  await seedProjects()
  await seedClients()
  await seedTeam()
  console.log('3KG content import complete')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
