import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react'
import {motion, useMotionValueEvent, useReducedMotion, useScroll} from 'motion/react'
import type {ExSection} from '../data/exhibition'
import {Caption, ExFigure, ExImg, VectorMark, ramp} from './primitives'

type Props = Extract<ExSection, {_type: 'exElevation'}> & {isStatic: boolean}
type Rect = {x: number; y: number; w: number}
type Layout = {plan0: Rect; plan1: Rect; elevation: Rect; sign: Rect; photo: {x: number; y: number; w: number; h: number}}

const STEP_EDGES = [0, 0.16, 0.56, 1]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Positions in stage pixels. The sign rectangle comes from the photo box, so the overlay lands on the real sign. */
function measure(width: number, height: number, props: Props, panel = {top: height - 320, right: 460}): Layout {
  const wide = width >= 900
  const photoAspect = (props.photo?.width ?? 1174) / (props.photo?.height ?? 774)
  const sign = props.signBox ?? {left: 56, top: 25.4, width: 31.56}
  const markAspect = (props.elevationMark?.height ?? 231) / (props.elevationMark?.width ?? 1000)
  let pw = height * photoAspect
  let ph = height
  if (pw < width) [pw, ph] = [width, width / photoAspect]
  // Never crop the sign itself: on narrow screens shrink the photo until the sign fits.
  const maxPw = (width * 0.9) / (sign.width / 100)
  if (pw > maxPw) [pw, ph] = [maxPw, maxPw / photoAspect]
  const signCx = (sign.left + sign.width / 2) / 100
  const signCy = (sign.top + (sign.width * markAspect * photoAspect) / 2) / 100
  const px = Math.min(0, Math.max(width - pw, width / 2 - signCx * pw))
  const py = ph < height ? 0 : Math.min(0, Math.max(height - ph, height * (wide ? 0.4 : 0.34) - signCy * ph))

  const big = Math.min(height * (wide ? 0.46 : 0.36), width * (wide ? 0.32 : 0.62))
  const small = Math.min(height * (wide ? 0.2 : 0.26), width * (wide ? 0.18 : 0.32))
  const plan1Y = height * (wide ? 0.14 : 0.3)
  const elevationY = plan1Y + small + height * (wide ? 0.07 : 0.04)
  // Desktop: keep the elevation (and its dimension line) clear of the step panel at the bottom left.
  const fitW = (panel.top - elevationY - 48) / markAspect
  let elevationW = wide ? Math.min(width * 0.7, 1180, Math.max(width * 0.36, fitW)) : width * 0.9
  let elevationX = width / 2 - elevationW / 2
  // Short screens: still too tall for the gap, so step it right of the panel instead.
  if (wide && elevationW > fitW && elevationX < panel.right + 32) {
    elevationX = panel.right + 32
    elevationW = Math.min(elevationW, width - elevationX - 32)
  }
  return {
    plan0: {x: width / 2 - big / 2, y: height * 0.5 - big / 2, w: big},
    plan1: {x: width / 2 - small / 2, y: plan1Y, w: small},
    elevation: {x: elevationX, y: elevationY, w: elevationW},
    sign: {x: px + (sign.left / 100) * pw, y: py + (sign.top / 100) * ph, w: (sign.width / 100) * pw},
    photo: {x: px, y: py, w: pw, h: ph},
  }
}

export function PlanToElevation(props: Props) {
  const reduce = useReducedMotion()
  const isStatic = props.isStatic || reduce || props.motion?.intensity === 'none'
  return isStatic ? <StaticElevation {...props} /> : <PinnedElevation {...props} />
}

function PinnedElevation(props: Props) {
  const runRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const planRef = useRef<HTMLDivElement>(null)
  const elevRef = useRef<HTMLDivElement>(null)
  const elevClipRef = useRef<HTMLDivElement>(null)
  const photoRef = useRef<HTMLDivElement>(null)
  const labelsRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const layoutRef = useRef<Layout | null>(null)
  const [layout, setLayout] = useState<Layout | null>(null)
  const [active, setActive] = useState(0)
  const {scrollYProgress} = useScroll({target: runRef, offset: ['start start', 'end end']})
  const steps = props.steps ?? []

  // Writes transforms straight to the elements: one scroll value drives every layer.
  const paint = useCallback((p: number) => {
    const l = layoutRef.current
    if (!l || !planRef.current || !elevRef.current || !elevClipRef.current || !photoRef.current || !labelsRef.current) return
    const settle = ramp(p, 0.06, 0.2)
    const plan = {x: lerp(l.plan0.x, l.plan1.x, settle), y: lerp(l.plan0.y, l.plan1.y, settle), w: lerp(l.plan0.w, l.plan1.w, settle)}
    const planFade = 1 - ramp(p, 0.5, 0.6)
    planRef.current.style.transform = `translate3d(${plan.x}px, ${plan.y}px, 0)`
    planRef.current.style.width = `${plan.w}px`
    planRef.current.style.opacity = String(planFade)

    const reveal = ramp(p, 0.16, 0.42)
    elevClipRef.current.style.clipPath = `inset(-2% ${(1 - reveal) * 100}% -2% 0)`
    const land = ramp(p, 0.56, 0.76)
    const k = lerp(l.elevation.w / l.sign.w, 1, land)
    const x = lerp(l.elevation.x, l.sign.x, land)
    const y = lerp(l.elevation.y, l.sign.y, land)
    elevRef.current.style.width = `${l.sign.w}px`
    elevRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`
    elevRef.current.style.opacity = String(1 - ramp(p, 0.8, 0.9))

    const photoIn = ramp(p, 0.54, 0.7)
    photoRef.current.style.opacity = String(photoIn)
    photoRef.current.style.transform = `translate3d(${l.photo.x}px, ${l.photo.y}px, 0) scale(${lerp(1.04, 1, ramp(p, 0.54, 0.9))})`
    labelsRef.current.style.opacity = String(ramp(p, 0.3, 0.42) * (1 - ramp(p, 0.5, 0.58)))
    if (headingRef.current) headingRef.current.style.opacity = String(planFade)
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const update = () => {
      const panel = stage.querySelector<HTMLElement>('.ex-elev__panel')
      const next = measure(stage.clientWidth, stage.clientHeight, props, panel ? {top: panel.offsetTop, right: panel.offsetLeft + panel.offsetWidth} : undefined)
      layoutRef.current = next
      setLayout(next)
      paint(scrollYProgress.get())
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [paint, props, scrollYProgress])

  useEffect(() => paint(scrollYProgress.get()), [layout, paint, scrollYProgress])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    paint(v)
    const index = STEP_EDGES.findIndex((edge, i) => v >= edge && v < (STEP_EDGES[i + 1] ?? 2))
    setActive(Math.max(0, Math.min(steps.length - 1, index)))
  })

  return (
    <div ref={runRef} className="ex-pin ex-elev" style={{['--runway' as string]: `${props.motion?.runway ?? 340}vh`, ['--runway-m' as string]: `${props.motion?.mobileRunway ?? 300}vh`}}>
      <div ref={stageRef} className="ex-pin__stage ex-elev__stage">
        <div ref={photoRef} className="ex-elev__photo" style={{width: layout?.photo.w, height: layout?.photo.h}}>
          {props.photo && <ExImg media={props.photo} />}
        </div>
        <h2 ref={headingRef} className="ex-h2 ex-elev__heading">{props.heading}</h2>
        <div ref={planRef} className="ex-elev__plan">
          {props.planMark && <VectorMark media={props.planMark} />}
          <span className="ex-elev__label">{props.planLabel}</span>
        </div>
        <div ref={elevRef} className="ex-elev__elevation">
          <div ref={elevClipRef}>{props.elevationMark && <VectorMark media={props.elevationMark} />}</div>
          <div ref={labelsRef} className="ex-elev__dims" aria-hidden="true">
            <span className="ex-dims__tick" />
            <span className="ex-elev__label">{props.elevationLabel}</span>
            <span className="ex-dims__tick ex-dims__tick--end" />
          </div>
        </div>
        <div className="ex-elev__panel">
          <ol className="ex-drawing__index" aria-label="Sequence">
            {steps.map((step, index) => (
              <li key={index} aria-current={index === active ? 'step' : undefined}>{step.label}</li>
            ))}
          </ol>
          <div className="ex-drawing__copy">
            {steps.map((step, index) => (
              <motion.p
                key={index}
                className="ex-drawing__step"
                initial={false}
                animate={{opacity: index === active ? 1 : 0, y: index === active ? 0 : index < active ? -14 : 14}}
                transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
                aria-hidden={index !== active}
              >
                {step.body}
              </motion.p>
            ))}
          </div>
          {props.photo && <Caption media={props.photo} className="ex-elev__photo-caption" />}
        </div>
      </div>
    </div>
  )
}

function StaticElevation(props: Props) {
  return (
    <div className="ex-wrap ex-elev-static">
      <h2 className="ex-h2">{props.heading}</h2>
      <div className="ex-elev-static__marks">
        <figure>
          {props.planMark && <VectorMark media={props.planMark} className="ex-elev-static__plan" />}
          <figcaption className="ex-elev__label">{props.planLabel}</figcaption>
          <p>{props.steps?.[0]?.body}</p>
        </figure>
        <figure>
          {props.elevationMark && <VectorMark media={props.elevationMark} />}
          <figcaption className="ex-elev__label">{props.elevationLabel}</figcaption>
          <p>{props.steps?.[1]?.body}</p>
        </figure>
      </div>
      {props.photo && <ExFigure media={props.photo} className="ex-elev-static__photo" />}
      <p className="ex-lede">{props.steps?.[2]?.body}</p>
    </div>
  )
}
