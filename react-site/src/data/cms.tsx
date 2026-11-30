import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'

export type CmsLink = {label: string; href: string; newTab?: boolean}
export type CmsTextStyle = {
  fontFamily?: 'sans' | 'mono' | 'system' | 'serif'
  desktopSize?: number
  mobileSize?: number
  color?: string
  weight?: number
  alignment?: 'left' | 'center' | 'right'
}
export type CmsImageDisplay = {
  desktopWidth?: number
  mobileWidth?: number
  desktopHeight?: number
  mobileHeight?: number
  fit?: 'cover' | 'contain' | 'fill'
  alignment?: 'left' | 'center' | 'right'
  cornerRadius?: number
}
export type CmsImage = {url: string; alt: string; caption?: string; display?: CmsImageDisplay}
export type CmsHeroSlide = {
  heading: string
  headingStyle?: CmsTextStyle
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
  titleStyle?: CmsTextStyle
  subtitleStyle?: CmsTextStyle
  overviewStyle?: CmsTextStyle
  storyStyle?: CmsTextStyle
  galleryHeadingStyle?: CmsTextStyle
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
  labelStyle?: CmsTextStyle
  headingStyle?: CmsTextStyle
  bodyStyle?: CmsTextStyle
}
export type CmsPageSection = CmsSectionReference | CmsContentSection

export type CmsContent = {
  homepage?: {
    sections?: CmsPageSection[]
    heroSlides?: CmsHeroSlide[]
    about?: {label?: string; heading?: string; italicWord?: string; paragraphs?: string[]; link?: CmsLink; headingStyle?: CmsTextStyle; bodyStyle?: CmsTextStyle}
    disciplinesHeading?: string
    selectedWorkHeading?: string
    clientsHeading?: string
    disciplinesHeadingStyle?: CmsTextStyle
    selectedWorkHeadingStyle?: CmsTextStyle
    clientsHeadingStyle?: CmsTextStyle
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
    headingStyle?: CmsTextStyle
    bodyStyle?: CmsTextStyle
    labelStyle?: CmsTextStyle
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
        internalTitle, "anchorId": anchorId.current, theme, layout, label, heading, paragraphs, labelStyle, headingStyle, bodyStyle,
        "image": image{alt, caption, display, "url": asset->url},
        "videoUrl": video.asset->url,
        "videoPoster": videoPoster{alt, caption, display, "url": asset->url},
        cta
      }
    },
    "heroSlides": heroSlides[]{heading, headingStyle, "videoUrl": video.asset->url, "poster": poster{alt, caption, display, "url": asset->url}, primaryLink, secondaryLink},
    about, disciplinesHeading, selectedWorkHeading, clientsHeading, teamHeading,
    disciplinesHeadingStyle, selectedWorkHeadingStyle, clientsHeadingStyle,
    "teamPhoto": teamPhoto{alt, caption, display, "url": asset->url}
  },
  "settings": *[_id == "siteSettings"][0]{
    siteTitle, "brandMark": brandMark{alt, display, "url": asset->url}, navigation, menuHeading,
    contactLabel, contactHeading, contactUrl, footerLinks, copyright, headingStyle, bodyStyle, labelStyle
  },
  "disciplines": *[_type == "discipline"] | order(order asc){name, category, order, services},
  "projects": *[_type == "project"] | order(order asc){
    "id": slug.current, title, category, featured, order, subtitle, overview, clientName, year, market, scope, challenge, solution, impact,
    titleStyle, subtitleStyle, overviewStyle, storyStyle, galleryHeadingStyle,
    "coverImage": coverImage{alt, caption, display, "url": asset->url},
    "clientLogo": clientLogo{alt, display, "url": asset->url}, tags,
    "gallery": gallery[]{alt, caption, display, "url": asset->url}
  },
  "clientSectors": *[_type == "clientSector"] | order(order asc){
    name, order, "clients": clients[]{name, website, "logo": logo{alt, display, "url": asset->url}}
  },
  "teamMembers": *[_type == "teamMember"] | order(order asc){
    name, specialty, order, bio, "photo": photo{alt, display, "url": asset->url}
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
