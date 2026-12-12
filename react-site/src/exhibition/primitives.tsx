import {createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode} from 'react'
import {useInView, useReducedMotion} from 'motion/react'
import {assetUrl, type ExMedia, type ExStatus} from '../data/exhibition'

/* Review mode: shows source/status notes on everything not yet cleared for publication. */
export const ReviewContext = createContext(false)

const statusLabels: Record<ExStatus, string> = {
  approved: 'Cleared',
  review: 'In review',
  'rights-check': 'Rights check',
  draft: 'Draft',
  unverified: 'To verify',
  reserve: 'Review only',
}

export function ReviewNote({status, note}: {status?: ExStatus; note?: string}) {
  const review = useContext(ReviewContext)
  if (!review || !status || status === 'approved') return null
  return (
    <span className="ex-review-note">
      <span className="ex-review-note__label">{statusLabels[status]}</span>
      {note && <span> {note}</span>}
    </span>
  )
}

export function Caption({media, className = ''}: {media: ExMedia; className?: string}) {
  if (!media.caption && !media.credit && (!media.status || media.status === 'approved')) return null
  return (
    <figcaption className={`ex-caption ${className}`}>
      {media.caption && <span>{media.caption}</span>}
      {media.credit && <span className="ex-caption__credit"> {media.credit}</span>}
      <ReviewNote status={media.status} note={media.statusNote} />
    </figcaption>
  )
}

const focusStyle = (media: ExMedia) =>
  ({'--focus': media.focus ?? '50% 50%', '--focus-m': media.mobileFocus ?? media.focus ?? '50% 50%'}) as CSSProperties

export function ExImg({media, className = '', eager = false, sizes}: {media: ExMedia; className?: string; eager?: boolean; sizes?: string}) {
  return (
    <img
      src={assetUrl(media.url)}
      alt={media.alt}
      width={media.width}
      height={media.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
      className={`ex-media ${className}`}
      style={focusStyle(media)}
    />
  )
}

export function ExFigure({media, className = '', imgClassName = '', captionClassName = ''}: {media: ExMedia; className?: string; imgClassName?: string; captionClassName?: string}) {
  return (
    <figure className={`ex-figure ${className}`}>
      {media.kind === 'video' ? <ExVideo media={media} className={imgClassName} /> : <ExImg media={media} className={imgClassName} />}
      <Caption media={media} className={captionClassName} />
    </figure>
  )
}

/* ---------- Video with play/pause, sound and off-screen pause ---------- */

const SOUND_EVENT = 'ex-sound-owner'

function Icon({name}: {name: 'play' | 'pause' | 'sound-on' | 'sound-off' | 'restart'}) {
  const paths = {
    play: 'M8 5.5v13l10.5-6.5z',
    pause: 'M8 5v14M16 5v14',
    'sound-off': 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5',
    'sound-on': 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11',
    restart: 'M5 12a7 7 0 1 0 2.1-5M5 4.5v3.8h3.8',
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="ex-icon" fill={name === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

type VideoProps = {
  media: ExMedia
  className?: string
  /** Loop silently while on screen (never under reduced motion). */
  ambient?: boolean
  controls?: boolean
  withRestart?: string
  label?: string
  eager?: boolean
}

export function ExVideo({media, className = '', ambient = true, controls = true, withRestart, label, eager = false}: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const id = useId()
  const reduce = useReducedMotion()
  const inView = useInView(ref, {amount: 0.25})
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [userPaused, setUserPaused] = useState(false)
  const autoplay = ambient && !reduce

  // Only one film speaks at a time.
  useEffect(() => {
    const onOwner = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id && ref.current) {
        ref.current.muted = true
        setMuted(true)
      }
    }
    window.addEventListener(SOUND_EVENT, onOwner)
    return () => window.removeEventListener(SOUND_EVENT, onOwner)
  }, [id])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (inView && (autoplay || !muted) && !userPaused) {
      video.play().catch(() => setPlaying(false))
    } else if (!inView) {
      video.pause()
    }
  }, [inView, autoplay, muted, userPaused])

  const {clipStart, clipEnd} = media
  const onTimeUpdate = () => {
    const video = ref.current
    if (video && clipEnd !== undefined && video.currentTime >= clipEnd) video.currentTime = clipStart ?? 0
  }

  const toggle = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) {
      setUserPaused(false)
      video.play().catch(() => undefined)
    } else {
      setUserPaused(true)
      video.pause()
    }
  }

  const setSound = (on: boolean, restart = false) => {
    const video = ref.current
    if (!video) return
    video.muted = !on
    setMuted(!on)
    if (on) window.dispatchEvent(new CustomEvent(SOUND_EVENT, {detail: id}))
    if (restart) video.currentTime = clipStart ?? 0
    if (on || restart) {
      setUserPaused(false)
      video.play().catch(() => undefined)
    }
  }

  return (
    <div className={`ex-video ${className}`} style={focusStyle(media)}>
      <video
        ref={ref}
        className="ex-media"
        poster={assetUrl(media.posterUrl)}
        muted
        playsInline
        loop={clipEnd === undefined}
        preload={eager ? 'auto' : 'none'}
        width={media.width}
        height={media.height}
        aria-label={label ?? media.alt}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={() => {
          if (clipStart && ref.current) ref.current.currentTime = clipStart
        }}
        onTimeUpdate={clipEnd !== undefined ? onTimeUpdate : undefined}
        onEnded={() => setMuted(true)}
      >
        <source src={`${assetUrl(media.url)}${clipStart ? `#t=${clipStart}` : ''}`} type="video/mp4" />
      </video>
      {controls && (
        <div className="ex-video__controls">
          <button type="button" className="ex-control" onClick={toggle} aria-label={playing ? 'Pause film' : 'Play film'}>
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          {media.hasSound && (
            <button type="button" className="ex-control" onClick={() => setSound(muted)} aria-pressed={!muted} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
              <Icon name={muted ? 'sound-off' : 'sound-on'} />
            </button>
          )}
          {withRestart && media.hasSound && (
            <button type="button" className="ex-control ex-control--wide" onClick={() => setSound(true, true)}>
              <Icon name="restart" />
              <span>{withRestart}</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Exact vector artwork, read from the master SVG ---------- */

export type VectorPath = {d: string; fill: string}
export type VectorArt = {viewBox: string; width: number; height: number; paths: VectorPath[]}
const vectorCache = new Map<string, Promise<VectorArt>>()

function loadVector(url: string) {
  if (!vectorCache.has(url)) {
    vectorCache.set(
      url,
      fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`Vector ${url}: ${response.status}`)
          return response.text()
        })
        .then((text) => {
          const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement
          const viewBox = svg.getAttribute('viewBox') ?? '0 0 100 100'
          const [, , width, height] = viewBox.split(/\s+/).map(Number)
          const paths = [...svg.querySelectorAll('path')].map((path) => ({d: path.getAttribute('d') ?? '', fill: path.getAttribute('fill') ?? 'currentColor'}))
          return {viewBox, width, height, paths}
        }),
    )
  }
  return vectorCache.get(url)!
}

export function useVector(media?: ExMedia) {
  const [art, setArt] = useState<VectorArt | null>(null)
  useEffect(() => {
    if (!media?.url) return
    let alive = true
    loadVector(assetUrl(media.url))
      .then((value) => alive && setArt(value))
      .catch(() => alive && setArt(null))
    return () => {
      alive = false
    }
  }, [media?.url])
  return art
}

type MarkProps = {media: ExMedia; className?: string; decorative?: boolean; children?: ReactNode}

/** Renders the master's own paths, unaltered in geometry and colour. */
export function VectorMark({media, className = '', decorative = false, children}: MarkProps) {
  const art = useVector(media)
  const ratio = media.width && media.height ? `${media.width} / ${media.height}` : undefined
  if (!art) return <div className={`ex-mark ${className}`} style={{aspectRatio: ratio}} />
  return (
    <svg
      viewBox={art.viewBox}
      className={`ex-mark ${className}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : media.alt}
    >
      {art.paths.map((path, index) => <path key={index} d={path.d} fill={path.fill} />)}
      {children}
    </svg>
  )
}

/* ---------- Dimension string, like the sketch's own dimension lines ---------- */

export function DimensionString({items}: {items: {value: string; label?: string}[]}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, {once: true, amount: 0.6})
  const reduce = useReducedMotion()
  return (
    <div ref={ref} className="ex-dims" data-drawn={inView || reduce || undefined}>
      <div className="ex-dims__line" aria-hidden="true" />
      <dl className="ex-dims__items" style={{gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`}}>
        {items.map((item, index) => (
          <div key={index} className="ex-dims__item" style={{transitionDelay: reduce ? '0ms' : `${200 + index * 110}ms`}}>
            <span className="ex-dims__tick" aria-hidden="true" />
            <dt className="ex-dims__label">{item.label}</dt>
            <dd className="ex-dims__value">{item.value}</dd>
          </div>
        ))}
        <span className="ex-dims__tick ex-dims__tick--end" aria-hidden="true" />
      </dl>
    </div>
  )
}

/* ---------- Scroll windows ---------- */

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
/** 0 before a, 1 after b, eased in between. */
export const ramp = (p: number, a: number, b: number) => {
  const t = clamp01((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** Fades in over [a,b] and out over [c,d]. */
export const windowed = (p: number, a: number, b: number, c: number, d: number) => ramp(p, a, b) * (1 - ramp(p, c, d))
