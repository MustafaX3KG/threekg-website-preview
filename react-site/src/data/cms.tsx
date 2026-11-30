import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'

export type CmsLink = {label: string; href: string; newTab?: boolean}
export type CmsImage = {url: string; alt: string; caption?: string}
export type CmsHeroSlide = {
  heading: string
  videoUrl?: string
  poster?: CmsImage
  primaryLink?: CmsLink
  secondaryLink?: CmsLink
}
export type CmsDiscipline = {name: string; category: string; order: number; services: string[]}
export type CmsProject = {
  id: string
  title: string
  category: string
  featured?: boolean
  order?: number
  coverImage: CmsImage
  clientLogo?: CmsImage
  tags: string[]
  gallery: CmsImage[]
  subtitle?: string
  overview?: string
  clientName?: string
  year?: string
  market?: string
  scope?: string[]
  challenge?: string
  solution?: string
  impact?: string
}
export type CmsClientSector = {
  name: string
  order: number
  clients: {name: string; logo: CmsImage; website?: string}[]
}
export type CmsTeamMember = {name: string; specialty: string; order: number; photo?: CmsImage; bio?: string}
export type CmsSectionReference = {
  _key: string
  _type: 'sectionReference'
  sectionType: 'hero' | 'about' | 'disciplines' | 'work' | 'clients' | 'team'
  hidden?: boolean
}
export type CmsContentSection = {
  _key: string
  _type: 'contentSection'
  internalTitle: string
  hidden?: boolean
  anchorId?: string
  theme?: 'light' | 'gray' | 'dark'
  layout?: 'stacked' | 'split' | 'media'
  label?: string
  heading?: string
  paragraphs?: string[]
  image?: CmsImage
  videoUrl?: string
  videoPoster?: CmsImage
  cta?: CmsLink
}
export type CmsPageSection = CmsSectionReference | CmsContentSection

export type CmsContent = {
  homepage?: {
    sections?: CmsPageSection[]
    heroSlides?: CmsHeroSlide[]
    about?: {label?: string; heading?: string; italicWord?: string; paragraphs?: string[]; link?: CmsLink}
    disciplinesHeading?: string
    selectedWorkHeading?: string
    clientsHeading?: string
    teamHeading?: string
    teamPhoto?: CmsImage
  }
  settings?: {
    siteTitle?: string
    brandMark?: CmsImage
    navigation?: CmsLink[]
    menuHeading?: string
    contactLabel?: string
    contactHeading?: string
    contactUrl?: string
    footerLinks?: CmsLink[]
    copyright?: string
  }
  disciplines?: CmsDiscipline[]
  projects?: CmsProject[]
  clientSectors?: CmsClientSector[]
  teamMembers?: CmsTeamMember[]
}

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || 'xzj13sw0'
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'
const apiVersion = '2026-11-29'
const query = `{
  "homepage": *[_id == "homepage"][0]{
    "sections": sections[]{
      _key, _type, hidden,
      _type == "sectionReference" => {sectionType},
      _type == "contentSection" => {
        internalTitle, "anchorId": anchorId.current, theme, layout, label, heading, paragraphs,
        "image": image{alt, caption, "url": asset->url},
        "videoUrl": video.asset->url,
        "videoPoster": videoPoster{alt, caption, "url": asset->url},
        cta
      }
    },
    "heroSlides": heroSlides[]{heading, "videoUrl": video.asset->url, "poster": poster{alt, caption, "url": asset->url}, primaryLink, secondaryLink},
    about, disciplinesHeading, selectedWorkHeading, clientsHeading, teamHeading,
    "teamPhoto": teamPhoto{alt, caption, "url": asset->url}
  },
  "settings": *[_id == "siteSettings"][0]{
    siteTitle, "brandMark": brandMark{alt, "url": asset->url}, navigation, menuHeading,
    contactLabel, contactHeading, contactUrl, footerLinks, copyright
  },
  "disciplines": *[_type == "discipline"] | order(order asc){name, category, order, services},
  "projects": *[_type == "project"] | order(order asc){
    "id": slug.current, title, category, featured, order, subtitle, overview, clientName, year, market, scope, challenge, solution, impact,
    "coverImage": coverImage{alt, caption, "url": asset->url},
    "clientLogo": clientLogo{alt, "url": asset->url}, tags,
    "gallery": gallery[]{alt, caption, "url": asset->url}
  },
  "clientSectors": *[_type == "clientSector"] | order(order asc){
    name, order, "clients": clients[]{name, website, "logo": logo{alt, "url": asset->url}}
  },
  "teamMembers": *[_type == "teamMember"] | order(order asc){
    name, specialty, order, bio, "photo": photo{alt, "url": asset->url}
  }
}`

const CmsContext = createContext<CmsContent | null>(null)

export function CmsProvider({children}: {children: ReactNode}) {
  const [content, setContent] = useState<CmsContent | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const endpoint = `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}`

    fetch(endpoint, {signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error(`Sanity request failed: ${response.status}`)
        return response.json()
      })
      .then((payload) => setContent(payload.result ?? null))
      .catch((error) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        console.error(error)
      })

    return () => controller.abort()
  }, [])

  return <CmsContext.Provider value={content}>{children}</CmsContext.Provider>
}

export function useCms() {
  return useContext(CmsContext)
}
