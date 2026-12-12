import {useEffect, useState} from 'react'

// Mirrors sanity-studio/schemaTypes/documents/caseExhibition.ts and objects/exhibitionParts.ts.

export type ExStatus = 'approved' | 'review' | 'rights-check' | 'draft' | 'unverified' | 'reserve'

export type ExMedia = {
  kind: 'image' | 'video' | 'vector'
  url: string
  posterUrl?: string
  width?: number
  height?: number
  alt: string
  caption?: string
  credit?: string
  /** Original file name or archive URL the derivative was made from. */
  source?: string
  status?: ExStatus
  statusNote?: string
  date?: string
  hasSound?: boolean
  /** Seconds; loop only this part of the film (e.g. an echo of a longer cut). */
  clipStart?: number
  clipEnd?: number
  /** CSS object-position for desktop and phones, e.g. "50% 30%". */
  focus?: string
  mobileFocus?: string
}

export type ExMotion = {
  /** none = static layout everywhere; subtle = shorter runways, no zooms; full = authored sequence. */
  intensity?: 'none' | 'subtle' | 'full'
  /** Scroll length of a pinned sequence, in viewport heights. */
  runway?: number
  mobileRunway?: number
}

export type ExTheme = 'limewash' | 'night' | 'navy'

type Base = {
  _key: string
  internalTitle: string
  hidden?: boolean
  /** Shown only in private review with ?reserve=1. Never in the public narrative. */
  reviewOnly?: boolean
  hideOnMobile?: boolean
  anchorId?: string
  /** Short name in the drawing-set title block and sheet index. */
  sheetTitle?: string
  theme?: ExTheme
  heading?: string
  motion?: ExMotion
}

export type ExFigure = {label?: string; value: string}
export type ExStep = {label?: string; body: string}
export type ExPress = {outlet: string; title?: string; url: string; year?: string; status?: ExStatus}

export type ExSection =
  | (Base & {_type: 'exOpening'; title: string; standfirst?: string; film?: ExMedia; soundLabel?: string})
  | (Base & {
      _type: 'exChapter'
      paragraphs?: string[]
      media?: ExMedia
      figures?: ExFigure[]
      asideHeading?: string
      asideParagraphs?: string[]
      asideMedia?: ExMedia
      quoteArabic?: string
      quoteTranslation?: string
      portrait?: ExMedia
    })
  | (Base & {
      _type: 'exRegisteredDrawing'
      steps?: ExStep[]
      layers?: ExMedia[]
      mark?: ExMedia
      /** Share of a sketch layer the room occupies, so the mark can be registered over it. */
      registration?: number
      solidLabel?: string
      voidLabel?: string
      note?: string
      compareHeading?: string
      compareBody?: string
      echo?: ExMedia
      echoCaption?: string
    })
  | (Base & {
      _type: 'exElevation'
      steps?: ExStep[]
      planMark?: ExMedia
      elevationMark?: ExMedia
      planLabel?: string
      elevationLabel?: string
      photo?: ExMedia
      /** Where the installed sign's artwork sits in the photo, as % of the photo box. */
      signBox?: {left: number; top: number; width: number}
    })
  | (Base & {
      _type: 'exSpecimen'
      intro?: string
      elements?: {media: ExMedia; arabic?: string; translation?: string; note?: string}[]
      roomHeading?: string
      room?: ExMedia[]
    })
  | (Base & {_type: 'exProcessFilm'; intro?: string; credit?: string; steps?: (ExStep & {media: ExMedia})[]; film?: ExMedia; finals?: ExMedia[]})
  | (Base & {
      _type: 'exMenu'
      intro?: string
      dishes?: {nameArabic?: string; name: string; note?: string; noteStatus?: ExStatus; noteStatusNote?: string; media: ExMedia}[]
      feedHeading?: string
      periods?: {label: string; title: string; body?: string; tags?: string[]; status?: ExStatus; statusNote?: string; media?: ExMedia[]}[]
    })
  | (Base & {
      _type: 'exCoda'
      lines?: string[]
      paragraphs?: string[]
      timeline?: {label: string; body: string; status?: ExStatus; statusNote?: string}[]
      pressHeading?: string
      pressNote?: string
      press?: ExPress[]
      credits?: {role: string; value: string; status?: ExStatus}[]
      backLabel?: string
      backHref?: string
    })
  | (Base & {_type: 'exReserve'; warning?: string; items?: ExMedia[]})

export type ExPalette = {paper?: string; ink?: string; navy?: string; sky?: string; marker?: string; night?: string}

export type Exhibition = {
  title: string
  slug: string
  approval?: 'preview' | 'approved'
  seo?: {title?: string; description?: string; imageUrl?: string}
  titleBlock?: {client?: string; location?: string; drawnBy?: string}
  palette?: ExPalette
  sections: ExSection[]
}

const media = `{kind, alt, caption, credit, source, status, statusNote, date, hasSound, clipStart, clipEnd, focus, mobileFocus,
  "url": select(kind == "image" => image.asset->url, file.asset->url),
  "width": coalesce(image.asset->metadata.dimensions.width, width), "height": coalesce(image.asset->metadata.dimensions.height, height),
  "posterUrl": poster.asset->url}`

/** Published document only: the public CDN never returns drafts, and nothing is published before approval. */
export const exhibitionQuery = `*[_type == "caseExhibition" && slug.current == $slug][0]{
  title, "slug": slug.current, approval, titleBlock, palette,
  "seo": seo{title, description, "imageUrl": image.asset->url},
  "sections": sections[]{
    ...,
    "film": film${media}, "media": media${media}, "asideMedia": asideMedia${media}, "portrait": portrait${media},
    "layers": layers[]${media}, "mark": mark${media}, "echo": echo${media},
    "planMark": planMark${media}, "elevationMark": elevationMark${media}, "photo": photo${media},
    "elements": elements[]{..., "media": media${media}}, "room": room[]${media},
    "steps": steps[]{..., "media": media${media}}, "finals": finals[]${media},
    "dishes": dishes[]{..., "media": media${media}},
    "periods": periods[]{..., "media": media[]${media}},
    "items": items[]${media}
  }
}`

/**
 * Uses the published Sanity document when there is one and the bundled fixture otherwise.
 * `?source=fixture` forces the fixture for review.
 */
export function useExhibition(slug: string, fixture: Exhibition) {
  const [page, setPage] = useState<Exhibition>(fixture)

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('source') === 'fixture') return
    // Typed loosely so the Studio's import script can typecheck this module without Vite's types.
    const env = (import.meta as {env?: Record<string, string | undefined>}).env ?? {}
    const projectId = env.VITE_SANITY_PROJECT_ID || 'xzj13sw0'
    const dataset = env.VITE_SANITY_DATASET || 'production'
    const controller = new AbortController()
    const url = `https://${projectId}.apicdn.sanity.io/v2026-11-29/data/query/${dataset}?query=${encodeURIComponent(exhibitionQuery)}&$slug=${encodeURIComponent(JSON.stringify(slug))}`
    fetch(url, {signal: controller.signal})
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const doc = payload?.result
        if (doc?.sections?.length) setPage(doc)
      })
      .catch(() => undefined) // offline or blocked: keep the fixture
    return () => controller.abort()
  }, [slug])

  return page
}

// Fixture paths are site-root relative ("assets/..."); case pages live two folders deep.
const siteRoot = () => document.documentElement.dataset.siteRoot ?? '../../'
export function assetUrl(path?: string) {
  if (!path) return ''
  if (/^(https?:|data:|\/)/.test(path)) return path
  return new URL(siteRoot() + path, window.location.href).href
}
export function siteHref(href: string) {
  return /^(https?:|mailto:|\/|#)/.test(href) ? href : siteRoot() + href
}
