import {useEffect, type CSSProperties} from 'react'
import {motion, useScroll, useSpring} from 'motion/react'
import {assetUrl, siteHref, type CaseSection, type CaseStudy} from '../../data/caseStudy'
import {Channels, Editorial, Impact, Market, Opening, Transition} from './sections'
import {Concept, Ecosystem, Journey, Localization} from './immersive'
import './caseStudy.css'

function setMeta(name: string, content: string | undefined, attribute: 'name' | 'property' = 'name') {
  if (!content) return
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, name)
    document.head.append(tag)
  }
  tag.content = content
}

function renderSection(section: CaseSection) {
  switch (section._type) {
    case 'caseOpening': return <Opening section={section} />
    case 'caseEditorial': return <Editorial section={section} />
    case 'caseMarket': return <Market section={section} />
    case 'caseConcept': return <Concept section={section} />
    case 'caseJourney': return <Journey section={section} />
    case 'caseEcosystem': return <Ecosystem section={section} />
    case 'caseLocalization': return <Localization section={section} />
    case 'caseChannels': return <Channels section={section} />
    case 'caseImpact': return <Impact section={section} />
    case 'caseTransition': return <Transition section={section} />
    default: return null
  }
}

const palette = (study: CaseStudy) => ({
  '--cs-brand-bg': study.palette?.background || 'var(--color-inverse-background)',
  '--cs-brand-fg': study.palette?.foreground || 'var(--color-inverse-foreground)',
  '--cs-accent': study.palette?.accent || 'var(--color-accent)',
}) as CSSProperties

// One project page; its chapters follow each other in order. Page title, SEO and nav come from the first chapter.
export default function CaseStudyPage({chapters}: {chapters: CaseStudy[]}) {
  const study = chapters[0]
  // Preview pages stay out of search results until every chapter on them is approved.
  const indexable = chapters.every((chapter) => chapter.approval === 'approved')
  const {scrollYProgress} = useScroll()
  const progress = useSpring(scrollYProgress, {stiffness: 200, damping: 40, restDelta: 0.001})

  useEffect(() => {
    document.title = study.seo?.title || study.title
    setMeta('description', study.seo?.description)
    setMeta('og:title', study.seo?.title || study.title, 'property')
    setMeta('og:description', study.seo?.description, 'property')
    if (study.seo?.imageUrl) setMeta('og:image', assetUrl(study.seo.imageUrl), 'property')
    setMeta('robots', indexable ? 'index, follow' : 'noindex, nofollow')
  }, [study, indexable])

  return (
    <div style={palette(study)} className="cs-root">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--color-line)] backdrop-blur-xl" style={{backgroundColor: 'color-mix(in srgb, var(--color-background) 86%, transparent)'}}>
        <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center px-[var(--space-page)] text-sm">
          <a href={siteHref('')} aria-label="3KG home" className="justify-self-start"><img src={assetUrl('assets/brand/3kg-mark.png')} alt="3KG" className="h-8 w-auto" /></a>
          <span className="hidden text-center sm:block">{study.nav?.label || study.title}</span>
          {study.nav?.backLink && <a href={siteHref(study.nav.backLink.href)} className="justify-self-end">← {study.nav.backLink.label}</a>}
        </div>
        <motion.div aria-hidden="true" className="h-[2px] origin-left bg-[var(--color-accent)]" style={{scaleX: progress}} />
      </header>
      <main>
        {chapters.map((chapter) => (
          <div key={chapter.chapterNumber} id={`chapter-${chapter.chapterNumber}`} style={palette(chapter)}>
            {chapter.sections.filter((section) => !section.hidden).map((section) => <div key={section._key}>{renderSection(section)}</div>)}
          </div>
        ))}
      </main>
    </div>
  )
}
