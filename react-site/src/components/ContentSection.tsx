import {motion, useReducedMotion} from 'motion/react'
import type {CmsContentSection} from '../data/cms'
import {imageSizeClass, imageStyle, textSizeClass, textStyle} from '../styles/cmsStyles'

export default function ContentSection({section}: {section: CmsContentSection}) {
  const reduceMotion = useReducedMotion()
  const isDark = section.theme === 'dark'
  const backgroundColor = isDark
    ? 'var(--color-inverse-background)'
    : section.theme === 'gray'
      ? 'var(--color-loader-background)'
      : 'var(--color-background)'
  const color = isDark ? 'var(--color-inverse-foreground)' : 'var(--color-foreground)'
  const media = section.videoUrl ? (
    <video
      src={section.videoUrl}
      poster={section.videoPoster?.url}
      aria-label={section.videoPoster?.alt || section.heading || section.internalTitle}
      className="h-full w-full object-cover"
      muted
      loop
      autoPlay
      playsInline
    />
  ) : section.image ? (
    <img src={section.image.url} alt={section.image.alt} className={`${imageSizeClass(section.image)} h-full w-full object-cover`} style={imageStyle(section.image)} />
  ) : null

  return (
    <section
      id={section.anchorId || undefined}
      className="border-t border-[var(--color-line)] px-[var(--space-page)] py-[var(--space-section)]"
      style={{backgroundColor, color, fontFamily: 'var(--font-sans)'}}
    >
      <motion.div
        initial={{opacity: 0, y: reduceMotion ? 0 : 28}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.2}}
        transition={{duration: reduceMotion ? 0 : 0.6, ease: 'easeOut'}}
        className={section.layout === 'split' ? 'grid gap-12 md:grid-cols-2 md:items-center' : 'grid gap-10'}
      >
        {section.layout === 'media' && media ? <div className="aspect-[16/9] overflow-hidden">{media}</div> : null}

        {section.layout !== 'media' || section.label || section.heading || section.paragraphs?.length || section.cta ? (
          <div className={section.layout === 'stacked' ? 'max-w-5xl' : ''}>
            {section.label ? <p className={`${textSizeClass(section.labelStyle)} mb-8 font-mono text-xs uppercase tracking-[0.16em]`} style={textStyle(section.labelStyle)}>{section.label}</p> : null}
            {section.heading ? (
              <h2 className={`${textSizeClass(section.headingStyle)} max-w-[12ch] text-[clamp(3rem,8vw,7rem)] font-medium leading-[0.88] tracking-[-0.06em]`} style={textStyle(section.headingStyle)}>
                {section.heading}
              </h2>
            ) : null}
            {section.paragraphs?.length ? (
              <div className={`${textSizeClass(section.bodyStyle)} mt-10 max-w-2xl space-y-6 text-[clamp(1.125rem,1.5vw,1.5rem)] leading-relaxed`} style={textStyle(section.bodyStyle)}>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            ) : null}
            {section.cta ? (
              <a
                href={section.cta.href}
                target={section.cta.newTab ? '_blank' : undefined}
                rel={section.cta.newTab ? 'noreferrer' : undefined}
                className="mt-10 inline-block border-b border-current pb-1"
              >
                {section.cta.label}
              </a>
            ) : null}
          </div>
        ) : null}

        {section.layout === 'split' && media ? <div className="aspect-[4/3] overflow-hidden">{media}</div> : null}
      </motion.div>
    </section>
  )
}
