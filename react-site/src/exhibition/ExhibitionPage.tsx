import {useEffect, useMemo, useRef, useState, type CSSProperties} from 'react'
import {AnimatePresence, motion} from 'motion/react'
import {siteHref, useExhibition, type ExSection, type Exhibition} from '../data/exhibition'
import {ReviewContext} from './primitives'
import {PlanToMark} from './PlanToMark'
import {PlanToElevation} from './PlanToElevation'
import {Chapter, Coda, Menu, Opening, ProcessFilm, Reserve, Specimen} from './sections'

function renderSection(section: ExSection, isStatic: boolean) {
  switch (section._type) {
    case 'exOpening': return <Opening {...section} />
    case 'exChapter': return <Chapter {...section} />
    case 'exRegisteredDrawing': return <PlanToMark {...section} isStatic={isStatic} />
    case 'exElevation': return <PlanToElevation {...section} isStatic={isStatic} />
    case 'exSpecimen': return <Specimen {...section} />
    case 'exProcessFilm': return <ProcessFilm {...section} />
    case 'exMenu': return <Menu {...section} />
    case 'exCoda': return <Coda {...section} />
    case 'exReserve': return <Reserve {...section} />
  }
}

const query = () => new URLSearchParams(window.location.search)
const useIsMobile = () => {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 899px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 899px)')
    const onChange = () => setMobile(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return mobile
}

export function ExhibitionPage({slug, fixture}: {slug: string; fixture: Exhibition}) {
  const page = useExhibition(slug, fixture)
  const isPreview = page.approval !== 'approved'
  const [review, setReview] = useState(() => isPreview && query().get('review') !== '0')
  const showReserve = isPreview && query().get('reserve') === '1'
  const mobile = useIsMobile()

  const sections = useMemo(
    () => page.sections.filter((section) => !section.hidden && (!section.reviewOnly || showReserve) && !(mobile && section.hideOnMobile)),
    [page.sections, showReserve, mobile],
  )
  const sheets = sections.filter((section) => section._type !== 'exOpening' && !section.reviewOnly)
  const [barHidden, setBarHidden] = useState(false)
  useEffect(() => {
    // Hide the bar while reading down, bring it back on any upward scroll (as the site navbar does).
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setBarHidden(y > last && y > 120)
      last = y
    }
    window.addEventListener('scroll', onScroll, {passive: true})
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const [current, setCurrent] = useState<string | null>(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const indexButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.title = page.seo?.title ?? page.title
  }, [page.seo?.title, page.title])

  // Which sheet is under the middle of the viewport.
  useEffect(() => {
    const nodes = [...document.querySelectorAll<HTMLElement>('[data-sheet]')]
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.getAttribute('data-sheet'))),
      {rootMargin: '-50% 0px -50% 0px'},
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [sections])

  useEffect(() => {
    if (!indexOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIndexOpen(false)
        indexButton.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [indexOpen])

  const currentIndex = sheets.findIndex((section) => section._key === current)
  const currentSheet = sheets[currentIndex]
  const palette = page.palette ?? {}
  const style = {
    '--ex-paper': palette.paper,
    '--ex-ink': palette.ink,
    '--ex-navy': palette.navy,
    '--ex-sky': palette.sky,
    '--ex-marker': palette.marker,
    '--ex-night': palette.night,
  } as CSSProperties

  return (
    <ReviewContext.Provider value={review}>
      <div className="ex-root" style={style}>
        <a className="ex-skip" href="#story">Skip to the story</a>
        <header className="ex-bar" data-hidden={barHidden || undefined}>
          <a className="ex-bar__home" href={siteHref('index.html')} aria-label="Three Kilograms, home">3KG</a>
          <a className="ex-bar__link" href={siteHref('index.html#work')}>Work</a>
          {isPreview && (
            <button type="button" className="ex-bar__review" aria-pressed={review} onClick={() => setReview((value) => !value)}>
              Review notes {review ? 'on' : 'off'}
            </button>
          )}
        </header>

        <main id="story">
          {sections.map((section, index) => (
            <section
              key={section._key}
              id={section.anchorId ?? section._key}
              data-sheet={section._type === 'exOpening' || section.reviewOnly ? undefined : section._key}
              data-theme={section.theme ?? 'limewash'}
              className={`ex-section ex-section--${section._type}`}
              aria-label={section._type === 'exOpening' ? undefined : section.sheetTitle ?? section.heading}
              tabIndex={-1}
            >
              {renderSection(section, false)}
              {index === 0 && <span className="sr-only">Case study by Three Kilograms.</span>}
            </section>
          ))}
        </main>

        {sheets.length > 0 && (
          <nav className="ex-titleblock" data-visible={currentSheet ? true : undefined} data-hidden={(barHidden && !indexOpen) || undefined} aria-label="Sheets">
            <button
              ref={indexButton}
              type="button"
              className="ex-titleblock__button"
              aria-expanded={indexOpen}
              aria-controls="sheet-index"
              onClick={() => setIndexOpen((value) => !value)}
            >
              <span className="ex-titleblock__project">{page.titleBlock?.client ?? page.title}</span>
              <span className="ex-titleblock__sheet">{currentSheet?.sheetTitle ?? 'Contents'}</span>
              <span className="ex-titleblock__count">
                Sheet {String(Math.max(1, currentIndex + 1)).padStart(2, '0')} / {String(sheets.length).padStart(2, '0')}
              </span>
            </button>
            <AnimatePresence>
              {indexOpen && (
                <motion.ol
                  id="sheet-index"
                  className="ex-titleblock__index"
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: 4, transition: {duration: 0.15}}}
                  transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                >
                  {sheets.map((section, index) => (
                    <li key={section._key}>
                      <a
                        href={`#${section.anchorId ?? section._key}`}
                        aria-current={section._key === current ? 'location' : undefined}
                        onClick={() => setIndexOpen(false)}
                      >
                        <span className="ex-titleblock__num">{String(index + 1).padStart(2, '0')}</span>
                        {section.sheetTitle ?? section.heading}
                      </a>
                    </li>
                  ))}
                </motion.ol>
              )}
            </AnimatePresence>
          </nav>
        )}

        <footer className="ex-foot">
          <span>{page.titleBlock?.drawnBy ?? 'Three Kilograms'}</span>
          <span>{page.titleBlock?.client} · {page.titleBlock?.location}</span>
        </footer>
      </div>
    </ReviewContext.Provider>
  )
}
