import {useLayoutEffect, useRef, useState, type CSSProperties} from 'react'
import {motion, useScroll, useTransform} from 'motion/react'
import type {CaseMedia, CaseSection} from '../../data/caseStudy'
import {Caption, Label, MediaView, Reveal, Section, SectionHeader, mobileClass, useMediaQuery, useMotionSettings, visibleMedia} from './shared'

type Of<T extends CaseSection['_type']> = Extract<CaseSection, {_type: T}>

const pad = 'px-[var(--space-page)]'

/** Measures an element's size and keeps it current (images loading, resizes). */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({width: 0, height: 0, viewport: 0})
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => setSize({width: element.offsetWidth, height: element.offsetHeight, viewport: document.documentElement.clientWidth}))
    observer.observe(element)
    observer.observe(document.documentElement)
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}

/* B — the concept: the English and Arabic lines close the gap between them as you scroll. */
export function Concept({section}: {section: Of<'caseConcept'>}) {
  const {scrollLinked, scrollLength} = useMotionSettings(section.motion)
  const ref = useRef<HTMLDivElement>(null)
  const {scrollYProgress} = useScroll({target: ref, offset: ['start start', 'end end']})
  const latinX = useTransform(scrollYProgress, [0, 0.5], ['-9vw', '0vw'])
  const arabicX = useTransform(scrollYProgress, [0, 0.5], ['9vw', '0vw'])
  const artOpacity = useTransform(scrollYProgress, [0.42, 0.7], [0, 1])
  const artY = useTransform(scrollYProgress, [0.42, 0.75], [60, 0])

  const lines = (moving: boolean) => (
    <p className="flex flex-col items-start gap-x-[1.5vw] gap-y-2 text-[clamp(2.8rem,8.4vw,8.6rem)] font-medium leading-[0.95] tracking-[-0.06em] md:flex-row md:items-baseline md:justify-center">
      <motion.span className="whitespace-nowrap" style={moving ? {x: latinX} : undefined}>{section.lineLatin}</motion.span>
      <motion.span lang="ar" dir="rtl" className="whitespace-nowrap tracking-normal" style={{color: 'var(--cs-accent)', ...(moving ? {x: arabicX} : {})}}>{section.lineArabic}</motion.span>
    </p>
  )
  const detail = (
    <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
      <div className="grid max-w-[46ch] gap-4 text-[clamp(1rem,1.3vw,1.2rem)] leading-[1.5]">
        {section.body?.map((paragraph) => <p key={paragraph} dir="auto" className="opacity-85">{paragraph}</p>)}
      </div>
      {section.artwork && <div><MediaView media={section.artwork} className="aspect-square w-full object-cover md:h-[min(44svh,26rem)] md:w-auto" /><Caption media={section.artwork} className="!opacity-80" /></div>}
    </div>
  )

  if (!scrollLinked) {
    return (
      <Section section={section} className={`${pad} py-[var(--space-section)]`}>
        <Label className="!text-[inherit] opacity-75">{section.label}</Label>
        <div className="my-16">{lines(false)}</div>
        {detail}
      </Section>
    )
  }

  return (
    <Section section={section}>
      <div ref={ref} style={{height: `${(scrollLength + 1) * 100}vh`}}>
        <div className={`sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden ${pad} pb-8 pt-24`}>
          <div className="flex justify-between gap-6">
            <Label className="!text-[inherit] opacity-75">{section.label}</Label>
            {section.heading && <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] opacity-75">{section.heading}</p>}
          </div>
          {lines(true)}
          <motion.div style={{opacity: artOpacity, y: artY}}>{detail}</motion.div>
        </div>
      </div>
    </Section>
  )
}

/* C — a long landing page read through a fixed browser frame, driven by the page's own scroll. */
export function Journey({section}: {section: Of<'caseJourney'>}) {
  const {scrollLinked, scrollLength} = useMotionSettings(section.motion)
  const wide = useMediaQuery('(min-width: 64rem)')
  const pinned = scrollLinked && wide && !!section.page
  const ref = useRef<HTMLDivElement>(null)
  const [frameRef, frame] = useSize<HTMLDivElement>()
  const [imageRef, image] = useSize<HTMLDivElement>()
  const {scrollYProgress} = useScroll({target: ref, offset: ['start start', 'end end']})
  const shift = Math.max(0, image.height - frame.height)
  const y = useTransform(scrollYProgress, [0.05, 0.95], [0, -shift])
  const objectives = section.objectives ?? []
  const active = useTransform(scrollYProgress, (value) => Math.min(objectives.length - 1, Math.floor(value * objectives.length)))
  const [activeIndex, setActiveIndex] = useState(0)
  useLayoutEffect(() => active.on('change', setActiveIndex), [active])

  const objectivesList = (
    <div>
      <Label>{section.objectivesHeading}</Label>
      <ol className="mt-6">
        {objectives.map((objective, index) => (
          <li key={objective} className="flex gap-4 border-t py-3.5 text-[0.98rem] leading-snug transition-opacity duration-500 cs-line" style={{opacity: pinned && activeIndex !== index ? 0.38 : 1}}>
            <span className="font-mono text-[0.68rem] cs-muted">{String(index + 1).padStart(2, '0')}</span>{objective}
          </li>
        ))}
      </ol>
    </div>
  )

  const browser = section.page && (
    <figure className="m-0">
      <div className="border cs-line" style={{backgroundColor: 'var(--color-background)'}}>
        <div className="flex items-center justify-between border-b px-4 py-2.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] cs-line cs-muted">
          <span>{section.pageAddress}</span>
          {!pinned && <span>{section.scrollHint}</span>}
        </div>
        <div ref={frameRef} className={pinned ? 'h-[72svh] overflow-hidden' : 'h-[70svh] overflow-y-auto overscroll-contain'} tabIndex={pinned ? undefined : 0} aria-label={section.page.alt}>
          <motion.div ref={imageRef} style={pinned ? {y} : undefined}>
            <MediaView media={section.page} eager className="block w-full" />
          </motion.div>
        </div>
      </div>
      <Caption media={section.page} />
    </figure>
  )

  const iterations = visibleMedia(section.iterations)

  return (
    <Section section={section} className="py-[var(--space-section)]">
      <div className={pad}><SectionHeader section={section} /></div>

      {pinned ? (
        <div ref={ref} className="mt-16" style={{height: `${scrollLength * 100}vh`}}>
          <div className={`sticky top-0 grid h-[100svh] grid-cols-[minmax(16rem,0.7fr)_1.3fr] items-center gap-16 ${pad}`}>
            <div>{objectivesList}<p className="mt-8 font-mono text-[0.65rem] uppercase tracking-[0.12em] cs-muted">{section.scrollHint} ↓</p></div>
            {browser}
          </div>
        </div>
      ) : (
        <div className={`mt-16 grid gap-12 ${pad}`}>{objectivesList}{browser}</div>
      )}

      {!!iterations.length && (
        <div className={`mt-[clamp(5rem,10vw,9rem)] ${pad}`}>
          <Reveal motionSettings={section.motion}><Label>{section.iterationsHeading}</Label></Reveal>
          <div className="mt-8 grid gap-[var(--space-page)] md:grid-cols-2">
            {iterations.map((item, index) => (
              <Reveal key={item.url} motionSettings={section.motion} delay={index * 0.12} className={mobileClass(item)}>
                <MediaView media={item} className="w-full" />
                <Caption media={item} />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </Section>
  )
}

/* D — the campaign ecosystem as a gallery wall walked sideways. Consecutive banners stack in one column. */
const heights: Record<NonNullable<CaseMedia['aspect']>, number> = {portrait: 1, square: 0.74, landscape: 0.56, banner: 0.27, tall: 1}

function columns(media: CaseMedia[]) {
  const result: CaseMedia[][] = []
  for (const item of media) {
    const last = result.at(-1)
    if (item.aspect === 'banner' && last?.[0].aspect === 'banner' && last.length < 3) last.push(item)
    else result.push([item])
  }
  return result
}

function WallItem({media}: {media: CaseMedia}) {
  const style = {height: `calc(var(--wall-h) * ${heights[media.aspect ?? 'square']})`, aspectRatio: media.kind === 'video' ? (media.aspect === 'portrait' ? '9 / 16' : '1') : undefined} as CSSProperties
  return (
    <figure className={`m-0 shrink-0 ${mobileClass(media)}`}>
      {/* eager: the wall's width must be known before the visitor reaches it */}
      <MediaView media={media} eager className="w-auto max-w-none" style={style} />
      <Caption media={media} className="max-w-[28ch]" />
    </figure>
  )
}

export function Ecosystem({section}: {section: Of<'caseEcosystem'>}) {
  const {scrollLinked, scrollLength} = useMotionSettings(section.motion)
  const wide = useMediaQuery('(min-width: 48rem)')
  const pinned = scrollLinked && wide
  const ref = useRef<HTMLDivElement>(null)
  const [trackRef, track] = useSize<HTMLDivElement>()
  const distance = Math.max(0, track.width - track.viewport)
  const {scrollYProgress} = useScroll({target: ref, offset: ['start start', 'end end']})
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const groups = section.groups ?? []
  const count = groups.reduce((total, group) => total + visibleMedia(group.media).length, 0)

  const groupsView = groups.map((group, index) => (
    <div key={group.title} className="shrink-0">
      <div className="mb-6 flex items-baseline gap-4 border-t pt-4 cs-line">
        <span className="font-mono text-[0.68rem] cs-muted">{String(index + 1).padStart(2, '0')}</span>
        <h3 className="text-lg font-medium tracking-[-0.02em]">{group.title}</h3>
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.1em] cs-muted">{group.meta}</span>
      </div>
      <div className="flex items-end gap-5">
        {columns(visibleMedia(group.media)).map((column) => (
          <div key={column[0].url} className="flex shrink-0 flex-col gap-4">
            {column.map((media) => <WallItem key={media.url} media={media} />)}
          </div>
        ))}
      </div>
    </div>
  ))

  const counter = count > 0 && <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] cs-muted"><span className="text-[1.1em]" style={{color: 'var(--cs-accent)'}}>{count}</span> {section.countSuffix}</p>

  return (
    <Section section={section} className="cs-wall pt-[var(--space-section)]">
      <div className={pad}><SectionHeader section={section} aside={counter} /></div>
      {pinned ? (
        <div ref={ref} style={{height: `${Math.max(scrollLength, 1.5) * 100}vh`}}>
          <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-14">
            <motion.div ref={trackRef} style={{x}} className={`flex w-max items-end gap-[clamp(4rem,8vw,8rem)] ${pad}`}>
              {groupsView}
            </motion.div>
          </div>
        </div>
      ) : (
        <div className={`mt-16 grid gap-16 pb-[var(--space-section)] ${pad}`}>
          {groupsView.map((group, index) => <div key={index} className="-mx-[var(--space-page)] overflow-x-auto px-[var(--space-page)] pb-2">{group}</div>)}
        </div>
      )}
    </Section>
  )
}

/* D — localization: English and Arabic versions side by side, the second set slightly lower like a hung diptych. */
export function Localization({section}: {section: Of<'caseLocalization'>}) {
  return (
    <Section section={section} className={`${pad} py-[var(--space-section)]`}>
      <SectionHeader section={section} />
      {section.pairs?.map((pair) => (
        <div key={pair.before.url} className="mt-16 lg:ml-[calc(16rem+2rem)]">
          <div className="grid gap-6 md:grid-cols-2 md:gap-[var(--space-page)]">
            {([[pair.before, pair.beforeLabel], [pair.after, pair.afterLabel]] as const).map(([media, label], index) => (
              <Reveal key={media.url} motionSettings={section.motion} delay={index * 0.15} className={index ? 'md:mt-16' : ''}>
                <p dir="auto" className="mb-3 font-mono text-[0.65rem] uppercase tracking-[0.1em] cs-muted">{label}</p>
                <MediaView media={media} className="w-full" />
                <Caption media={media} />
              </Reveal>
            ))}
          </div>
          {pair.note && <p className="mt-8 max-w-[56ch] text-[0.98rem] leading-relaxed cs-muted">{pair.note}</p>}
        </div>
      ))}
    </Section>
  )
}
