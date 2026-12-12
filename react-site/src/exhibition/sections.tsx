import {useRef, useState} from 'react'
import {AnimatePresence, motion, useReducedMotion, useScroll, useTransform} from 'motion/react'
import {assetUrl, siteHref, type ExSection} from '../data/exhibition'
import {Caption, DimensionString, ExFigure, ExImg, ExVideo, ReviewNote} from './primitives'

type Of<T extends ExSection['_type']> = Extract<ExSection, {_type: T}>
const EASE = [0.16, 1, 0.3, 1] as const

/* ---------- Opening: the brand film, full bleed ---------- */

export function Opening(props: Of<'exOpening'>) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const {scrollYProgress} = useScroll({target: ref, offset: ['start start', 'end start']})
  // The film recedes as the page begins: a slow settle, not parallax for its own sake.
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.94])
  const dim = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 0.5])
  return (
    <div ref={ref} className="ex-opening">
      <motion.div className="ex-opening__film" style={{scale}}>
        {props.film && <ExVideo media={props.film} eager withRestart={props.soundLabel} />}
        <motion.div className="ex-opening__dim" style={{opacity: dim}} aria-hidden="true" />
      </motion.div>
      <div className="ex-opening__copy">
        <motion.h1 className="ex-opening__title" initial={{opacity: 0, y: reduce ? 0 : 28}} animate={{opacity: 1, y: 0}} transition={{duration: 0.9, ease: EASE, delay: 0.15}}>
          {props.title}
        </motion.h1>
        {props.standfirst && (
          <motion.p className="ex-opening__standfirst" initial={{opacity: 0, y: reduce ? 0 : 18}} animate={{opacity: 1, y: 0}} transition={{duration: 0.9, ease: EASE, delay: 0.32}}>
            {props.standfirst}
          </motion.p>
        )}
      </div>
      {props.film && (
        <p className="ex-opening__caption">
          {props.film.caption}
          <ReviewNote status={props.film.status} note={props.film.statusNote} />
        </p>
      )}
    </div>
  )
}

/* ---------- The room ---------- */

export function Chapter(props: Of<'exChapter'>) {
  return (
    <div className="ex-wrap ex-room">
      <div className="ex-room__intro">
        <h2 className="ex-h2">{props.heading}</h2>
        <div className="ex-room__text">
          {props.paragraphs?.map((paragraph, index) => <p key={index} className={index === 0 ? 'ex-lede' : 'ex-body'}>{paragraph}</p>)}
        </div>
        {props.media && <ExFigure media={props.media} className="ex-room__photo" />}
      </div>

      {props.figures?.length ? <DimensionString items={props.figures} /> : null}

      <div className="ex-room__aside">
        {props.asideMedia && <ExFigure media={props.asideMedia} className="ex-room__still" />}
        <div className="ex-room__anecdote">
          <h3 className="ex-h3">{props.asideHeading}</h3>
          {props.asideParagraphs?.map((paragraph, index) => <p key={index} className="ex-body">{paragraph}</p>)}
          {props.quoteArabic && (
            <blockquote className="ex-proverb">
              <p lang="ar" dir="rtl" className="ex-proverb__ar">{props.quoteArabic}</p>
              <p className="ex-proverb__en">{props.quoteTranslation}</p>
            </blockquote>
          )}
        </div>
        {props.portrait && <ExFigure media={props.portrait} className="ex-room__portrait" />}
      </div>
    </div>
  )
}

/* ---------- Graphic language: a specimen sheet, then the room itself ---------- */

export function Specimen(props: Of<'exSpecimen'>) {
  return (
    <div className="ex-wrap ex-spec">
      <div className="ex-spec__head">
        <h2 className="ex-h2">{props.heading}</h2>
        {props.intro && <p className="ex-lede">{props.intro}</p>}
      </div>
      <ul className="ex-spec__sheet">
        {props.elements?.map((element, index) => (
          <motion.li
            key={index}
            className="ex-spec__item"
            initial={{opacity: 0, y: 24}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.4}}
            transition={{duration: 0.8, ease: EASE, delay: index * 0.08}}
          >
            <div className="ex-spec__art"><ExImg media={element.media} /></div>
            <div className="ex-spec__legend">
              {element.arabic && <p lang="ar" dir="rtl" className="ex-spec__ar">{element.arabic}</p>}
              <p className="ex-spec__en">{element.translation}</p>
              {element.note && <p className="ex-spec__note">{element.note}</p>}
              <ReviewNote status={element.media.status} note={element.media.statusNote} />
            </div>
          </motion.li>
        ))}
      </ul>
      {props.room?.length ? (
        <div className="ex-spec__room">
          <h3 className="ex-h3">{props.roomHeading}</h3>
          <div className="ex-spec__room-grid">
            {props.room.map((media, index) => (
              <ExFigure key={media.url} media={media} className={`ex-spec__room-item ex-spec__room-item--${index + 1}`} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

/* ---------- The mural: process sheets scroll past the film ---------- */

export function ProcessFilm(props: Of<'exProcessFilm'>) {
  return (
    <div className="ex-wrap ex-mural">
      <div className="ex-mural__head">
        <h2 className="ex-h2 ex-mural__title">{props.heading}</h2>
        {props.intro && <p className="ex-lede">{props.intro}</p>}
        {props.credit && <p className="ex-mural__credit">{props.credit}</p>}
      </div>
      <div className="ex-mural__body">
        <ol className="ex-mural__steps">
          {props.steps?.map((step, index) => (
            <li key={index} className="ex-mural__step">
              <ExFigure media={step.media} className={`ex-mural__sheet ${(step.media.height ?? 1) > (step.media.width ?? 1) ? 'is-tall' : ''}`} />
              <div className="ex-mural__step-copy">
                <h3 className="ex-h4">{step.label}</h3>
                <p className="ex-body">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        {props.film && (
          <div className="ex-mural__film-rail">
            <figure className="ex-mural__film">
              <ExVideo media={props.film} />
              <Caption media={props.film} />
            </figure>
          </div>
        )}
      </div>
      {props.finals?.length ? (
        <div className="ex-mural__finals">
          {props.finals.map((media) => <ExFigure key={media.url} media={media} />)}
        </div>
      ) : null}
    </div>
  )
}

/* ---------- A daily ritual: the menu, served one plate at a time ---------- */

export function Menu(props: Of<'exMenu'>) {
  const dishes = props.dishes ?? []
  const [current, setCurrent] = useState(0)
  const reduce = useReducedMotion()
  const dish = dishes[current]

  const onKey = (event: React.KeyboardEvent, index: number) => {
    const next = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? index + 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? index - 1 : null
    if (next === null) return
    event.preventDefault()
    const wrapped = (next + dishes.length) % dishes.length
    setCurrent(wrapped)
    document.getElementById(`dish-tab-${wrapped}`)?.focus()
  }

  return (
    <div className="ex-wrap ex-menu">
      <div className="ex-menu__head">
        <h2 className="ex-h2">{props.heading}</h2>
        {props.intro && <p className="ex-lede">{props.intro}</p>}
      </div>
      {dish && (
        <div className="ex-menu__board">
          <div className="ex-menu__list" role="tablist" aria-label="Dishes" aria-orientation="vertical">
            {dishes.map((item, index) => (
              <button
                key={item.name}
                id={`dish-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={index === current}
                aria-controls="dish-panel"
                tabIndex={index === current ? 0 : -1}
                onClick={() => setCurrent(index)}
                onKeyDown={(event) => onKey(event, index)}
                className="ex-menu__dish"
              >
                {item.nameArabic && <span lang="ar" dir="rtl" className="ex-menu__ar">{item.nameArabic}</span>}
                <span className="ex-menu__en">{item.name}</span>
              </button>
            ))}
          </div>
          <div id="dish-panel" role="tabpanel" aria-labelledby={`dish-tab-${current}`} className="ex-menu__plate">
            <div className="ex-menu__frame" style={{aspectRatio: '3 / 2'}}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={dish.media.url}
                  className="ex-menu__photo"
                  initial={reduce ? {opacity: 0} : {clipPath: 'circle(0% at 50% 55%)'}}
                  animate={reduce ? {opacity: 1} : {clipPath: 'circle(75% at 50% 55%)'}}
                  exit={{opacity: 1}}
                  transition={{duration: reduce ? 0.2 : 0.85, ease: EASE}}
                >
                  <ExImg media={dish.media} eager />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="ex-menu__note">
              {dish.note && <p className="ex-body">{dish.note} <ReviewNote status={dish.noteStatus} note={dish.noteStatusNote} /></p>}
              <Caption media={dish.media} />
            </div>
          </div>
        </div>
      )}
      {/* Preload the other plates so the reveal never waits on the network. */}
      <div hidden>{dishes.map((item) => <link key={item.media.url} rel="prefetch" href={assetUrl(item.media.url)} />)}</div>

      {props.periods?.length ? (
        <div className="ex-feed">
          <h3 className="ex-h3">{props.feedHeading}</h3>
          <div className="ex-feed__periods">
            {props.periods.map((period) => (
              <article key={period.label} className="ex-feed__period">
                <p className="ex-feed__year">{period.label}</p>
                <h4 className="ex-h4">{period.title}</h4>
                {period.body && <p className="ex-body">{period.body}</p>}
                {period.tags?.length ? (
                  <ul className="ex-feed__tags">
                    {period.tags.map((tag) => <li key={tag} lang={/[؀-ۿ]/.test(tag) ? 'ar' : undefined} dir={/[؀-ۿ]/.test(tag) ? 'rtl' : undefined}>{tag}</li>)}
                  </ul>
                ) : null}
                <ReviewNote status={period.status} note={period.statusNote} />
                {period.media?.map((media) => <ExFigure key={media.url} media={media} className="ex-feed__post" />)}
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

/* ---------- Coda ---------- */

export function Coda(props: Of<'exCoda'>) {
  return (
    <div className="ex-wrap ex-coda">
      <div className="ex-coda__lines" aria-label={props.lines?.join(' ')}>
        {props.lines?.map((line, index) => (
          <motion.p
            key={index}
            className="ex-coda__line"
            aria-hidden="true"
            initial={{opacity: 0, y: '0.4em'}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.8}}
            transition={{duration: 0.9, ease: EASE, delay: index * 0.18}}
          >
            {line}
          </motion.p>
        ))}
      </div>
      <div className="ex-coda__grid">
        <div>
          {props.paragraphs?.map((paragraph, index) => <p key={index} className="ex-lede">{paragraph}</p>)}
          {props.timeline?.length ? (
            <dl className="ex-coda__timeline">
              {props.timeline.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>
                    {item.body} <ReviewNote status={item.status} note={item.statusNote} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        {props.credits?.length ? (
          <dl className="ex-coda__credits">
            {props.credits.map((credit) => (
              <div key={credit.role}>
                <dt>{credit.role}</dt>
                <dd>
                  {credit.value} <ReviewNote status={credit.status} />
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {props.press?.length ? (
        <div className="ex-press">
          <h3 className="ex-h3">{props.pressHeading}</h3>
          {props.pressNote && <p className="ex-press__note">{props.pressNote}</p>}
          <ul className="ex-press__list">
            {props.press.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  <span className="ex-press__outlet">{item.outlet}</span>
                  {item.title && <span className="ex-press__title">{item.title}</span>}
                  {item.year && <span className="ex-press__year">{item.year}</span>}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <ReviewNote status={props.press.some((item) => item.status && item.status !== 'approved') ? 'unverified' : undefined} note="Links, dates and quoting permission to be checked before publication." />
        </div>
      ) : null}
      {props.backHref && (
        <a className="ex-back" href={siteHref(props.backHref)}>
          <span aria-hidden="true">←</span> {props.backLabel}
        </a>
      )}
    </div>
  )
}

/* ---------- Review-only reserve ---------- */

export function Reserve(props: Of<'exReserve'>) {
  return (
    <div className="ex-wrap ex-reserve">
      <p className="ex-reserve__warning" role="note">{props.warning}</p>
      <h2 className="ex-h2">{props.heading}</h2>
      <div className="ex-reserve__items">
        {props.items?.map((media) => <ExFigure key={media.url} media={media} />)}
      </div>
    </div>
  )
}
