import {useEffect, useState} from 'react'
import type {CmsLink} from './cms'

// Mirrors sanity-studio/schemaTypes/documents/caseStudy.ts and objects/caseStudyParts.ts.

export type CaseMedia = {
  kind: 'image' | 'video'
  url: string
  posterUrl?: string
  alt: string
  caption?: string
  aspect?: 'square' | 'portrait' | 'landscape' | 'banner' | 'tall'
  hasSound?: boolean
  hideOnMobile?: boolean
  status?: 'concept' | 'review' | 'approved' | 'published'
  date?: string
  source?: string
}
export type CaseMetric = {value: string; label: string; context?: string; source?: string}
export type CaseNote = {title: string; meta?: string; body?: string}
export type CaseMotion = {intensity?: 'none' | 'subtle' | 'expressive'; duration?: number; scrollLength?: number}

type SectionBase = {
  _key: string
  internalTitle: string
  hidden?: boolean
  hideOnMobile?: boolean
  anchorId?: string
  theme?: 'paper' | 'ink' | 'brand'
  label?: string
  heading?: string
  intro?: string
  motion?: CaseMotion
}

export type CaseSection =
  | (SectionBase & {_type: 'caseOpening'; title: string; subtitle?: string; background?: CaseMedia; credits?: CaseNote[]})
  | (SectionBase & {_type: 'caseEditorial'; paragraphs?: string[]; media?: CaseMedia[]})
  | (SectionBase & {
      _type: 'caseMarket'
      factsHeading?: string
      facts?: CaseMetric[]
      factsSource?: string
      personasHeading?: string
      personas?: CaseNote[]
      competitorsHeading?: string
      competitors?: CaseNote[]
      phasesHeading?: string
      phases?: CaseNote[]
      principles?: CaseNote[]
    })
  | (SectionBase & {_type: 'caseConcept'; lineLatin?: string; lineArabic?: string; body?: string[]; artwork?: CaseMedia})
  | (SectionBase & {
      _type: 'caseJourney'
      objectivesHeading?: string
      objectives?: string[]
      page?: CaseMedia
      pageAddress?: string
      scrollHint?: string
      iterationsHeading?: string
      iterations?: CaseMedia[]
    })
  | (SectionBase & {_type: 'caseEcosystem'; groups?: {title: string; meta?: string; media?: CaseMedia[]}[]; countSuffix?: string})
  | (SectionBase & {
      _type: 'caseLocalization'
      pairs?: {before: CaseMedia; beforeLabel?: string; after: CaseMedia; afterLabel?: string; note?: string}[]
    })
  | (SectionBase & {
      _type: 'caseChannels'
      channels?: {title: string; meta?: string; body?: string; points?: CaseNote[]; media?: CaseMedia[]}[]
    })
  | (SectionBase & {
      _type: 'caseImpact'
      period?: string
      metrics?: CaseMetric[]
      breakdownHeading?: string
      breakdown?: {name: string; channel?: string; figures?: CaseMetric[]}[]
      footnote?: string
    })
  | (SectionBase & {_type: 'caseTransition'; nextLabel?: string; nextTitle?: string; body?: string; media?: CaseMedia; links?: CmsLink[]})

export type CaseStudy = {
  title: string
  slug: string
  chapterNumber?: string
  chapterTitle?: string
  approval?: 'preview' | 'approved'
  seo?: {title?: string; description?: string; imageUrl?: string}
  nav?: {label?: string; backLink?: CmsLink}
  palette?: {background?: string; foreground?: string; accent?: string}
  sections: CaseSection[]
}

const media = `{kind, alt, caption, aspect, hasSound, hideOnMobile, status, date, source,
  "url": select(kind == "video" => video.asset->url, image.asset->url), "posterUrl": poster.asset->url}`

// Every published chapter on this page, in order. Chapters of one project share the page slug.
export const caseStudyQuery = `*[_type == "caseStudy" && slug.current == $slug] | order(chapterNumber asc){
  title, "slug": slug.current, chapterNumber, chapterTitle, approval, nav, palette,
  "seo": seo{title, description, "imageUrl": image.asset->url},
  "sections": sections[]{
    ...,
    "background": background${media},
    "media": select(_type == "caseTransition" => media${media}, media[]${media}),
    "artwork": artwork${media},
    "page": page${media},
    "iterations": iterations[]${media},
    "groups": groups[]{title, meta, "media": media[]${media}},
    "pairs": pairs[]{beforeLabel, afterLabel, note, "before": before${media}, "after": after${media}},
    "channels": channels[]{title, meta, body, points, "media": media[]${media}}
  }
}`

/**
 * Loads a page's chapters from Sanity and falls back to the local fixture until a
 * chapter is published (none is created in production before approval).
 * `?source=fixture` forces the fixture.
 */
export function useCaseStudy(slug: string, fixture: CaseStudy[]) {
  const [chapters, setChapters] = useState<CaseStudy[]>(fixture)

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('source') === 'fixture') return
    const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || 'xzj13sw0'
    const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'
    const controller = new AbortController()
    const params = `$slug=${encodeURIComponent(JSON.stringify(slug))}`
    fetch(`https://${projectId}.apicdn.sanity.io/v2026-11-29/data/query/${dataset}?query=${encodeURIComponent(caseStudyQuery)}&${params}`, {signal: controller.signal})
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const published = (payload?.result ?? []).filter((chapter: CaseStudy) => chapter.sections?.length)
        if (published.length) setChapters(published)
      })
      .catch(() => undefined) // offline or blocked: keep the fixture
    return () => controller.abort()
  }, [slug])

  return chapters
}

// Fixture paths are site-root relative ("assets/..."); case-study pages live two folders deep.
const siteRoot = () => document.documentElement.dataset.siteRoot ?? '../../'
export function assetUrl(path?: string) {
  if (!path) return ''
  if (/^(https?:|data:|\/)/.test(path)) return path
  return new URL(siteRoot() + path, window.location.href).href
}
export function siteHref(href: string) {
  return /^(https?:|mailto:|\/)/.test(href) ? href : siteRoot() + href
}
