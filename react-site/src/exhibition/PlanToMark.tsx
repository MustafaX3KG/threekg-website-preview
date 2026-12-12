import {useRef, useState} from 'react'
import {motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue} from 'motion/react'
import type {ExSection} from '../data/exhibition'
import {ExImg, ExVideo, ReviewNote, ramp, useVector, windowed, type VectorArt} from './primitives'

type Props = Extract<ExSection, {_type: 'exRegisteredDrawing'}> & {isStatic: boolean}

// Scroll windows for the four steps (fractions of the pinned runway).
const STEP_EDGES = [0, 0.2, 0.44, 0.6, 1]

/** viewBox that centres the artwork's own bounds and scales them to `share` of the board, matching the sketch crops. */
function registeredViewBox(art: VectorArt, share: number) {
  const numbers = art.paths.flatMap((path) => path.d.match(/-?\d*\.?\d+/g)?.map(Number) ?? [])
  const xs = numbers.filter((_, index) => index % 2 === 0)
  const ys = numbers.filter((_, index) => index % 2 === 1)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const size = Math.max(x1 - x0, y1 - y0) / share
  return {viewBox: `${(x0 + x1) / 2 - size / 2} ${(y0 + y1) / 2 - size / 2} ${size} ${size}`, size, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2}
}

function Board({section, progress}: {section: Props; progress: MotionValue<number>}) {
  const {layers = [], mark, registration = 0.64, solidLabel, voidLabel} = section
  const art = useVector(mark)
  // At progress 1 the board rests on its end state: the mark over a faint plan. Static boards pass a fixed 1.
  const planO = useTransform(progress, (v) => 1 - 0.62 * ramp(v, 0.2, 0.32) - 0.26 * ramp(v, 0.58, 0.72))
  const s1O = useTransform(progress, (v) => windowed(v, 0.2, 0.32, 0.44, 0.54))
  const s2O = useTransform(progress, (v) => ramp(v, 0.44, 0.54) * (1 - 0.92 * ramp(v, 0.6, 0.74)))
  const draw = useTransform(progress, (v) => ramp(v, 0.58, 0.76))
  const fill = useTransform(progress, (v) => ramp(v, 0.72, 0.86))
  const notes = useTransform(progress, (v) => ramp(v, 0.86, 0.93))
  const opacities = [planO, s1O, s2O]

  const box = art && registeredViewBox(art, registration)
  const unit = box ? box.size / 100 : 1

  return (
    <div className="ex-board">
      {layers.slice(0, 3).map((layer, index) => (
        <motion.div key={layer.url} className="ex-board__layer" style={{opacity: opacities[index]}}>
          <ExImg media={layer} eager={index === 0} />
        </motion.div>
      ))}
      {mark && art && box && (
        <svg viewBox={box.viewBox} className="ex-board__mark" role="img" aria-label={mark.alt}>
          {art.paths.map((path, index) => (
            <motion.path key={index} d={path.d} fill={path.fill} stroke={path.fill} strokeWidth={unit * 0.28} style={{pathLength: draw, fillOpacity: fill, strokeOpacity: draw}} />
          ))}
          {/* Leader notes in the manner of the sketches' own "solid" and "void" annotations. */}
          <motion.g className="ex-board__notes" style={{opacity: notes}} aria-hidden="true">
            {solidLabel && (
              <>
                <path d={`M ${box.cx + 136} ${box.cy - 44} C ${box.cx + 136} ${box.cy - 8}, ${box.cx + 118} ${box.cy + 16}, ${box.cx + 86} ${box.cy + 20}`} fill="none" stroke="currentColor" strokeWidth={unit * 0.22} />
                <circle cx={box.cx + 86} cy={box.cy + 20} r={unit * 0.6} fill="currentColor" />
                <text x={box.cx + 128} y={box.cy - 52} fontSize={unit * 2.8}>{solidLabel}</text>
              </>
            )}
            {voidLabel && (
              <>
                <path d={`M ${box.cx - 136} ${box.cy - 8} C ${box.cx - 100} ${box.cy - 8}, ${box.cx - 60} ${box.cy - 14}, ${box.cx - 18} ${box.cy - 10}`} fill="none" stroke="currentColor" strokeWidth={unit * 0.22} />
                <circle cx={box.cx - 18} cy={box.cy - 10} r={unit * 0.6} fill="currentColor" />
                <text x={box.cx - 136} y={box.cy - 16} fontSize={unit * 2.8}>{voidLabel}</text>
              </>
            )}
          </motion.g>
        </svg>
      )}
    </div>
  )
}

function Steps({section, progress}: {section: Props; progress: MotionValue<number>}) {
  const steps = section.steps ?? []
  const [active, setActive] = useState(0)
  useMotionValueEvent(progress, 'change', (v) => {
    const index = STEP_EDGES.findIndex((edge, i) => v >= edge && v < (STEP_EDGES[i + 1] ?? 2))
    setActive(Math.max(0, Math.min(steps.length - 1, index)))
  })
  return (
    <div className="ex-drawing__steps">
      <ol className="ex-drawing__index" aria-label="Sequence">
        {steps.map((step, index) => (
          <li key={index} aria-current={index === active ? 'step' : undefined}>
            {step.label}
          </li>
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
    </div>
  )
}

export function PlanToMark(props: Props) {
  const reduce = useReducedMotion()
  const runRef = useRef<HTMLDivElement>(null)
  const {scrollYProgress} = useScroll({target: runRef, offset: ['start start', 'end end']})
  const endState = useMotionValue(1)
  const isStatic = props.isStatic || reduce || props.motion?.intensity === 'none'
  const runway = props.motion?.runway ?? 420
  const mobileRunway = props.motion?.mobileRunway ?? 340

  return (
    <div className="ex-drawing">
      {isStatic ? (
        <div className="ex-drawing__static ex-wrap">
          <h2 className="ex-h2">{props.heading}</h2>
          <ol className="ex-drawing__sheets">
            {(props.layers ?? []).map((layer, index) => (
              <li key={layer.url}>
                <div className="ex-drawing__thumb"><ExImg media={layer} /></div>
                <p><strong>{props.steps?.[index]?.label}</strong> {props.steps?.[index]?.body}</p>
              </li>
            ))}
          </ol>
          <div className="ex-drawing__static-board">
            <Board section={props} progress={endState} />
            <p><strong>{props.steps?.[3]?.label}</strong> {props.steps?.[3]?.body}</p>
          </div>
        </div>
      ) : (
        <div ref={runRef} className="ex-pin" style={{['--runway' as string]: `${runway}vh`, ['--runway-m' as string]: `${mobileRunway}vh`}}>
          <div className="ex-pin__stage ex-drawing__stage">
            <h2 className="ex-h2 ex-drawing__heading">{props.heading}</h2>
            <Board section={props} progress={scrollYProgress} />
            <Steps section={props} progress={scrollYProgress} />
          </div>
        </div>
      )}

      <div className="ex-wrap ex-compare-row">
        <Compare section={props} />
        {props.echo && (
          <figure className="ex-echo">
            <ExVideo media={props.echo} className="ex-echo__video" />
            <figcaption className="ex-caption">
              {props.echoCaption} <span className="ex-caption__credit">{props.echo.caption}</span>
              <ReviewNote status={props.echo.status} note={props.echo.statusNote} />
            </figcaption>
          </figure>
        )}
      </div>
      {props.note && <p className="ex-wrap ex-footnote">{props.note}</p>}
    </div>
  )
}

function Compare({section}: {section: Props}) {
  const [split, setSplit] = useState(50)
  const plan = section.layers?.[0]
  if (!plan || !section.mark) return null
  return (
    <div className="ex-compare">
      <h3 className="ex-h3">{section.compareHeading}</h3>
      <p className="ex-compare__body" id="compare-help">{section.compareBody}</p>
      <div className="ex-compare__frame" style={{['--split' as string]: `${split}%`}}>
        <div className="ex-board ex-board--compare">
          <div className="ex-board__layer"><ExImg media={plan} /></div>
        </div>
        <div className="ex-compare__top" aria-hidden="true">
          <CompareMark section={section} />
        </div>
        <span className="ex-compare__handle" aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          className="ex-compare__range"
          aria-label="Divider between floor plan and square mark"
          aria-describedby="compare-help"
          aria-valuetext={`${split}% mark shown`}
        />
      </div>
    </div>
  )
}

function CompareMark({section}: {section: Props}) {
  const art = useVector(section.mark)
  if (!art || !section.mark) return null
  const box = registeredViewBox(art, section.registration ?? 0.64)
  return (
    <svg viewBox={box.viewBox} className="ex-board__mark">
      <rect x={box.cx - box.size / 2} y={box.cy - box.size / 2} width={box.size} height={box.size} className="ex-compare__paper" />
      {art.paths.map((path, index) => <path key={index} d={path.d} fill={path.fill} />)}
    </svg>
  )
}

