import type {CSSProperties} from 'react'
import type {CmsImage, CmsTextStyle} from '../data/cms'

type CmsProperties = CSSProperties & Record<`--cms-${string}`, string | number>

const fonts = {
  sans: 'var(--font-sans)',
  mono: 'var(--font-mono)',
  system: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
}

export function textStyle(style?: CmsTextStyle): CmsProperties | undefined {
  if (!style) return undefined
  return {
    '--cms-text-size-mobile': style.mobileSize ? `${style.mobileSize}px` : 'inherit',
    '--cms-text-size-desktop': style.desktopSize ? `${style.desktopSize}px` : 'inherit',
    fontFamily: style.fontFamily ? fonts[style.fontFamily] : undefined,
    color: style.color || undefined,
    fontWeight: style.weight || undefined,
    textAlign: style.alignment || undefined,
  }
}

export function imageStyle(image?: CmsImage | {display?: CmsImage['display']}): CmsProperties | undefined {
  const display = image?.display
  if (!display) return undefined
  const margin = display.alignment === 'left' ? '0 auto 0 0' : display.alignment === 'right' ? '0 0 0 auto' : '0 auto'
  return {
    '--cms-image-width-mobile': `${display.mobileWidth ?? 100}%`,
    '--cms-image-width-desktop': `${display.desktopWidth ?? 100}%`,
    '--cms-image-height-mobile': display.mobileHeight ? `${display.mobileHeight}px` : 'auto',
    '--cms-image-height-desktop': display.desktopHeight ? `${display.desktopHeight}px` : 'auto',
    objectFit: display.fit || undefined,
    borderRadius: display.cornerRadius ? `${display.cornerRadius}px` : undefined,
    margin,
  }
}

export function siteTypographyStyle(styles?: {headingStyle?: CmsTextStyle; bodyStyle?: CmsTextStyle; labelStyle?: CmsTextStyle}): CmsProperties | undefined {
  if (!styles) return undefined
  const result: CmsProperties = {}
  const groups = [['heading', styles.headingStyle], ['body', styles.bodyStyle], ['label', styles.labelStyle]] as const
  for (const [name, style] of groups) {
    if (!style) continue
    if (style.mobileSize) result[`--cms-${name}-size-mobile`] = `${style.mobileSize}px`
    if (style.desktopSize) result[`--cms-${name}-size-desktop`] = `${style.desktopSize}px`
    if (style.fontFamily) result[`--cms-${name}-font`] = fonts[style.fontFamily]
    if (style.color) result[`--cms-${name}-color`] = style.color
    if (style.weight) result[`--cms-${name}-weight`] = style.weight
    if (style.alignment) result[`--cms-${name}-alignment`] = style.alignment
  }
  return result
}
