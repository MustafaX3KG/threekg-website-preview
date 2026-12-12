import {useRef} from 'react'
import {motion, useScroll, useTransform} from 'motion/react'
import {siteHref, type CaseSection} from '../../data/caseStudy'
import {Caption, Label, MediaView, Reveal, Section, SectionHeader, mobileClass, useMotionSettings, visibleMedia} from './shared'

type Of<T extends CaseSection['_type']> = Extract<CaseSection, {_type: T}>

const pad = 'px-[var(--space-page)]'
const sectionY = 'py-[var(--space-section)]'
const block = 'mt-[clamp(5rem,10vw,9rem)] grid gap-8 lg:grid-cols-[16rem_1fr]'

export function Opening({section}: {section: Of<'caseOpening'>}) {
  const ref = useRef<HTMLDivElement>(null)
  const {distance, duration, scrollLinked} = useMotionSettings(section.motion)
  const {scrollYProgress} = useScroll({target: ref, offset: ['start start', 'end start']})
  const y = useTransform(scrollYProgress, [0, 1], ['0%', scrollLinked ? '18%' : '0%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, scrollLinked ? 1.14 : 1.04])
  const rise = (delay: number) => ({initial: {opacity: 0, y: distance}, animate: {opacity: 1, y: 0}, transition: {duration, delay: duration ? delay : 0, ease: [0.22, 1, 0.36, 1] as const}})

  return (
    <Section section={section}>
      <div ref={ref} className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
        {section.background && (
          <motion.div aria-hidden="true" className="absolute inset-0" style={{y, scale}}>
            <MediaView media={section.background} eager decorative className="h-full w-full object-cover opacity-55" />
          </motion.div>
        )}
        <div className="cs-opening-scrim absolute inset-0" aria-hidden="true" />
        <div className={`relative ${pad} pb-10 pt-32`}>
          <motion.div {...rise(0.1)}><Label className="mb-6 !text-[inherit] opacity-80">{section.label}</Label></motion.div>
          <motion.h1 {...rise(0.2)} className="text-[clamp(4.25rem,16.5vw,16rem)] font-medium leading-[0.8] tracking-[-0.075em]">{section.title}</motion.h1>
          {section.subtitle && <motion.p {...rise(0.35)} className="mt-8 max-w-[24ch] text-[clamp(1.35rem,2.8vw,2.6rem)] leading-[1.05] tracking-[-0.035em]">{section.subtitle}</motion.p>}
          {!!section.credits?.length && (
            <motion.dl {...rise(0.5)} className="mt-14 grid gap-6 border-t pt-5 cs-line sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_2fr]">
              {section.credits.map((credit) => (
                <div key={credit.title}>
                  <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] opacity-70">{credit.title}</dt>
                  <dd className="mt-2 text-sm leading-snug">{credit.body}</dd>
                </div>
              ))}
            </motion.dl>
          )}
        </div>
      </div>
    </Section>
  )
}

export function Editorial({section}: {section: Of<'caseEditorial'>}) {
  const media = visibleMedia(section.media)
  return (
    <Section section={section} className={`${pad} ${sectionY}`}>
      <Reveal motionSettings={section.motion} className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <Label className="pt-2">{section.label}</Label>
        <div>
          {section.heading && <h2 className="max-w-[22ch] text-[clamp(2rem,4.6vw,4.4rem)] font-medium leading-[1] tracking-[-0.045em]">{section.heading}</h2>}
          <div className="mt-12 grid max-w-5xl gap-6 text-[clamp(1.05rem,1.4vw,1.3rem)] leading-[1.5] md:grid-cols-2 md:gap-12">
            {section.paragraphs?.map((paragraph) => <p key={paragraph} className="cs-muted">{paragraph}</p>)}
          </div>
        </div>
      </Reveal>
      {!!media.length && (
        <div className="mt-16 grid gap-[var(--space-page)] md:grid-cols-2">
          {media.map((item) => <Reveal key={item.url} motionSettings={section.motion} className={mobileClass(item)}><MediaView media={item} className="w-full" /><Caption media={item} /></Reveal>)}
        </div>
      )}
    </Section>
  )
}

export function Market({section}: {section: Of<'caseMarket'>}) {
  const {duration, scrollLinked} = useMotionSettings(section.motion)
  return (
    <Section section={section} className={`${pad} ${sectionY}`}>
      <SectionHeader section={section} />

      {!!section.facts?.length && (
        <Reveal motionSettings={section.motion} className={block}>
          <Label className="pt-2">{section.factsHeading}</Label>
          <div>
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
              {section.facts.map((fact) => (
                <div key={fact.label} className="border-t pt-5 cs-line">
                  <p className="text-[clamp(2.6rem,4.6vw,4.4rem)] font-medium leading-none tracking-[-0.05em]">{fact.value}</p>
                  <p className="mt-4 max-w-[22ch] text-sm leading-snug">{fact.label}</p>
                  {fact.context && <p className="mt-1 text-sm cs-muted">{fact.context}</p>}
                </div>
              ))}
            </div>
            {section.factsSource && <p className="mt-8 text-xs cs-muted">{section.factsSource}</p>}
          </div>
        </Reveal>
      )}

      {!!section.personas?.length && (
        <div className={block}>
          <Reveal motionSettings={section.motion}><Label className="pt-2">{section.personasHeading}</Label></Reveal>
          <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {section.personas.map((persona, index) => (
              <Reveal as="li" key={persona.title} motionSettings={section.motion} delay={index * 0.08} className="border-t pt-5 cs-line">
                  <span className="font-mono text-[0.68rem] cs-muted">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="mt-6 text-[clamp(1.8rem,2.6vw,2.4rem)] font-medium leading-none tracking-[-0.04em]">{persona.title}</h3>
                  {persona.meta && <p className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.1em] cs-muted">{persona.meta}</p>}
                  {persona.body && <p className="mt-5 text-[0.95rem] leading-relaxed">{persona.body}</p>}
              </Reveal>
            ))}
          </ol>
        </div>
      )}

      {!!section.competitors?.length && (
        <Reveal motionSettings={section.motion} className={block}>
          <Label className="pt-2">{section.competitorsHeading}</Label>
          <ul>
            {section.competitors.map((competitor) => (
              <li key={competitor.title} className="grid gap-2 border-t py-5 cs-line md:grid-cols-[14rem_14rem_1fr] md:gap-8">
                <span className="text-xl font-medium tracking-[-0.03em]">{competitor.title}</span>
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] cs-muted md:pt-1.5">{competitor.meta}</span>
                <span dir="auto" className="max-w-[52ch] text-[0.95rem] leading-relaxed cs-muted md:text-start">{competitor.body}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {!!section.phases?.length && (
        <div className={block}>
          <Reveal motionSettings={section.motion}><Label className="pt-2">{section.phasesHeading}</Label></Reveal>
          <div>
            <div className="relative mb-8 h-px cs-line-bg" aria-hidden="true">
              <motion.div
                className="absolute inset-y-0 left-0 w-full origin-left bg-current"
                initial={{scaleX: scrollLinked ? 0 : 1}}
                whileInView={{scaleX: 1}}
                viewport={{once: true, amount: 1}}
                transition={{duration: duration * 2, ease: 'easeInOut'}}
              />
            </div>
            <ol className="grid gap-10 sm:grid-cols-2 xl:grid-cols-4">
              {section.phases.map((phase, index) => (
                <Reveal as="li" key={phase.title} motionSettings={section.motion} delay={index * 0.15}>
                    <span className="font-mono text-[0.68rem] cs-muted">{String(index + 1).padStart(2, '0')} →</span>
                    <h3 className="mt-3 text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium leading-none tracking-[-0.04em]">{phase.title}</h3>
                    {phase.body && <p className="mt-4 max-w-[30ch] text-[0.95rem] leading-relaxed cs-muted">{phase.body}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      )}

      {!!section.principles?.length && (
        <Reveal motionSettings={section.motion} className={`${block} lg:mt-24`}>
          <span />
          <ul className="grid gap-10 border-t pt-8 cs-line md:grid-cols-3">
            {section.principles.map((principle) => (
              <li key={principle.title}>
                <p className="text-[clamp(1.8rem,3vw,2.8rem)] font-medium leading-none tracking-[-0.045em]">{principle.title}</p>
                {principle.meta && <p className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.1em] cs-muted">{principle.meta}</p>}
                {principle.body && <p className="mt-4 max-w-[34ch] text-[0.95rem] leading-relaxed">{principle.body}</p>}
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  )
}

export function Channels({section}: {section: Of<'caseChannels'>}) {
  return (
    <Section section={section} className={`${pad} ${sectionY}`}>
      <SectionHeader section={section} />
      {section.channels?.map((channel, index) => {
        const media = visibleMedia(channel.media)
        const featured = media.length === 3 && media[0].aspect === 'portrait'
        return (
          <div key={channel.title} className="mt-[clamp(5rem,10vw,9rem)] grid gap-10 border-t pt-8 cs-line lg:grid-cols-[minmax(16rem,0.8fr)_1.2fr] lg:gap-16">
            <Reveal motionSettings={section.motion} className="self-start lg:sticky lg:top-28">
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] cs-muted">{String(index + 1).padStart(2, '0')} · {channel.meta}</p>
              <h3 className="mt-5 text-[clamp(2rem,3.4vw,3.2rem)] font-medium leading-[0.95] tracking-[-0.045em]">{channel.title}</h3>
              {channel.body && <p className="mt-6 max-w-[42ch] text-[1.02rem] leading-relaxed cs-muted">{channel.body}</p>}
            </Reveal>
            <div>
              {!!channel.points?.length && (
                <ul className={media.length ? 'mb-10' : ''}>
                  {channel.points.map((point, pointIndex) => (
                    <Reveal as="li" key={point.title} motionSettings={section.motion} delay={pointIndex * 0.08} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b py-5 cs-line">
                        <span className="text-[clamp(1.6rem,3.2vw,3rem)] font-medium leading-none tracking-[-0.045em]">{point.title}</span>
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] cs-muted">{point.meta}</span>
                    </Reveal>
                  ))}
                </ul>
              )}
              {!!media.length && (
                <div className={featured ? 'grid grid-cols-[0.82fr_1fr] gap-4 md:gap-6' : 'grid gap-4 md:grid-cols-2 md:gap-6'}>
                  {media.map((item, mediaIndex) => (
                    <Reveal key={item.url} motionSettings={section.motion} delay={mediaIndex * 0.1} className={`${mobileClass(item)} ${featured && mediaIndex === 0 ? 'row-span-2' : ''}`}>
                      <MediaView media={item} className={`w-full ${featured && mediaIndex === 0 ? 'aspect-[9/16]' : ''}`} />
                      <Caption media={item} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </Section>
  )
}

export function Impact({section}: {section: Of<'caseImpact'>}) {
  return (
    <Section section={section} className={`${pad} ${sectionY}`}>
      <SectionHeader section={section} aside={section.period && <p className="max-w-[44ch] font-mono text-[0.68rem] uppercase leading-relaxed tracking-[0.1em] cs-muted">{section.period}</p>} />
      {!!section.metrics?.length && (
        <div className="mt-[clamp(4rem,8vw,7rem)] grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-4">
          {section.metrics.map((metric, index) => (
            <Reveal key={metric.label} motionSettings={section.motion} delay={index * 0.1}>
              <div className="border-t pt-6 cs-line">
                <p className="whitespace-nowrap text-[clamp(2.6rem,4.8vw,5rem)] font-medium leading-none tracking-[-0.055em]">{metric.value}</p>
                <p className="mt-5 text-base">{metric.label}</p>
                {metric.context && <p className="mt-2 max-w-[30ch] text-sm leading-snug cs-muted">{metric.context}</p>}
              </div>
            </Reveal>
          ))}
        </div>
      )}
      {!!section.breakdown?.length && (
        <Reveal motionSettings={section.motion} className={block}>
          <Label className="pt-2">{section.breakdownHeading}</Label>
          <ul>
            {section.breakdown.map((row) => (
              <li key={row.name} className="grid gap-3 border-t py-5 cs-line md:grid-cols-[14rem_8rem_1fr] md:items-baseline md:gap-8">
                <span className="text-lg font-medium tracking-[-0.02em]">{row.name}</span>
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] cs-muted">{row.channel}</span>
                <span className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                  {row.figures?.map((figure) => <span key={figure.label}><span className="tabular-nums">{figure.value}</span> <span className="cs-muted">{figure.label}</span></span>)}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
      {section.footnote && <p className="mt-12 max-w-[70ch] text-xs leading-relaxed cs-muted lg:ml-[calc(16rem+2rem)]">{section.footnote}</p>}
    </Section>
  )
}

export function Transition({section}: {section: Of<'caseTransition'>}) {
  return (
    <Section section={section} className={`${pad} pb-16 pt-[var(--space-section)]`}>
      <Reveal motionSettings={section.motion} className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <Label className="pt-2">{section.label}</Label>
        <div>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em]">{section.nextLabel}</p>
          <h2 className="mt-6 max-w-[16ch] text-[clamp(2.6rem,7vw,7rem)] font-medium leading-[0.9] tracking-[-0.06em]">{section.nextTitle}</h2>
          {section.body && <p className="mt-8 max-w-[48ch] text-[clamp(1.05rem,1.4vw,1.3rem)] leading-[1.5] cs-muted">{section.body}</p>}
        </div>
      </Reveal>
      {section.media && (
        <Reveal motionSettings={section.motion} className={`mt-16 ${mobileClass(section.media)}`}>
          <MediaView media={section.media} className="aspect-[2.79] w-full" />
          <Caption media={section.media} />
        </Reveal>
      )}
      {!!section.links?.length && (
        <div className="mt-16 flex flex-wrap justify-between gap-6 border-t pt-6 text-sm cs-line">
          {section.links.map((link) => (
            <a key={link.href} href={siteHref(link.href)} target={link.newTab ? '_blank' : undefined} rel={link.newTab ? 'noreferrer' : undefined} className="border-b border-transparent hover:border-current">← {link.label}</a>
          ))}
        </div>
      )}
    </Section>
  )
}
