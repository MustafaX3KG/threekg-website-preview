import {useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react'
import {motion, useInView, useReducedMotion} from 'motion/react'
import {assetUrl, type CaseMedia, type CaseMotion, type CaseSection} from '../../data/caseStudy'

const themes: Record<NonNullable<CaseSection['theme']>, CSSProperties> = {
  paper: {backgroundColor: 'var(--color-background)', color: 'var(--color-foreground)'},
  ink: {backgroundColor: 'var(--color-inverse-background)', color: 'var(--color-inverse-foreground)'},
  brand: {backgroundColor: 'var(--cs-brand-bg)', color: 'var(--cs-brand-fg)'},
}

const distances = {none: 0, subtle: 28, expressive: 64}

/** Reveal settings from the section's CMS motion options. Scroll-linked effects stay off for reduced motion. */
export function useMotionSettings(settings?: CaseMotion) {
  const reduce = useReducedMotion()
  const intensity = settings?.intensity ?? 'subtle'
  return {
    distance: reduce ? 0 : distances[intensity],
    duration: reduce ? 0 : settings?.duration ?? 0.8,
    scrollLinked: !reduce && intensity !== 'none',
    scrollLength: settings?.scrollLength ?? 2.5,
  }
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

export function Section({section, children, className = ''}: {section: CaseSection; children: ReactNode; className?: string}) {
  return (
    <section
      id={section.anchorId || section._key}
      data-theme={section.theme ?? 'paper'}
      aria-label={section.heading || section.internalTitle}
      className={`relative ${section.hideOnMobile ? 'hidden md:block' : ''} ${className}`}
      style={themes[section.theme ?? 'paper']}
    >
      {children}
    </section>
  )
}

export function Reveal({motionSettings, children, className, delay = 0, as = 'div'}: {motionSettings?: CaseMotion; children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li'}) {
  const {distance, duration} = useMotionSettings(motionSettings)
  const Tag = as === 'li' ? motion.li : motion.div
  return (
    <Tag
      className={className}
      initial={{opacity: 0, y: distance}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.2}}
      transition={{duration, delay: duration ? delay : 0, ease: [0.22, 1, 0.36, 1]}}
    >
      {children}
    </Tag>
  )
}

export function Label({children, className = ''}: {children?: ReactNode; className?: string}) {
  if (!children) return null
  return <p className={`font-mono text-[0.7rem] uppercase tracking-[0.14em] cs-muted ${className}`}>{children}</p>
}

/** Label, heading and intro shared by most sections. */
export function SectionHeader({section, aside}: {section: CaseSection; aside?: ReactNode}) {
  if (!section.label && !section.heading && !section.intro) return null
  return (
    <Reveal motionSettings={section.motion} className="grid gap-8 lg:grid-cols-[16rem_1fr]">
      <Label className="pt-2">{section.label}</Label>
      <div className="grid gap-8">
        {section.heading && <h2 className="max-w-[18ch] text-[clamp(2.2rem,5.2vw,4.8rem)] font-medium leading-[0.95] tracking-[-0.045em]">{section.heading}</h2>}
        {(section.intro || aside) && (
          <div className="flex flex-wrap items-end justify-between gap-6">
            {section.intro && <p className="max-w-[46ch] text-[clamp(1.05rem,1.4vw,1.3rem)] leading-[1.45] cs-muted">{section.intro}</p>}
            {aside}
          </div>
        )}
      </div>
    </Reveal>
  )
}

export function Caption({media, className = ''}: {media: CaseMedia; className?: string}) {
  if (!media.caption) return null
  return <p dir="auto" className={`mt-3 font-mono text-[0.68rem] uppercase tracking-[0.1em] cs-muted ${className}`}>{media.caption}</p>
}

/**
 * Image or video. Videos are muted loops that play only while on screen, never autoplay
 * for reduced motion, and offer a sound toggle when the CMS marks the sound as meaningful.
 */
export function MediaView({media, className = '', style, eager = false, decorative = false}: {media: CaseMedia; className?: string; style?: CSSProperties; eager?: boolean; decorative?: boolean}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLVideoElement>(null)
  const inView = useInView(ref, {amount: 0.35})
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (inView && !reduce) video.play().catch(() => undefined)
    else video.pause()
  }, [inView, reduce])

  if (media.kind !== 'video') {
    return <img src={assetUrl(media.url)} alt={media.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} style={style} />
  }

  const showControls = !decorative && (media.hasSound || reduce)
  return (
    <div className={`relative ${className}`} style={style}>
      <video
        ref={ref}
        src={assetUrl(media.url)}
        poster={assetUrl(media.posterUrl)}
        aria-label={decorative ? undefined : media.alt}
        aria-hidden={decorative || undefined}
        muted={muted}
        loop
        playsInline
        preload={eager ? 'auto' : 'none'}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block h-full w-full object-cover"
      />
      {showControls && (
        <div className="absolute bottom-3 left-3 flex gap-2 font-mono text-[0.65rem] uppercase tracking-[0.1em]">
          <button type="button" onClick={() => (playing ? ref.current?.pause() : ref.current?.play())} className="cs-chip">{playing ? 'Pause' : 'Play'}</button>
          {media.hasSound && (
            <button type="button" aria-pressed={!muted} onClick={() => { setMuted(!muted); ref.current?.play() }} className="cs-chip">{muted ? 'Sound on' : 'Sound off'}</button>
          )}
        </div>
      )}
    </div>
  )
}

export const visibleMedia = (items?: CaseMedia[] | null) => (items ?? []).filter(Boolean)
export const mobileClass = (media: CaseMedia) => (media.hideOnMobile ? 'hidden md:block' : '')
