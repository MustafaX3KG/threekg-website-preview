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
  const result: CmsProperties = {}
  if (style.mobileSize) result['--cms-text-size-mobile'] = `${style.mobileSize}px`
  if (style.desktopSize) result['--cms-text-size-desktop'] = `${style.desktopSize}px`
  if (style.fontFamily) result.fontFamily = fonts[style.fontFamily]
  if (style.color) result.color = style.color
  if (style.weight) result.fontWeight = style.weight
  if (style.alignment) result.textAlign = style.alignment
  return result
}

export function textSizeClass(style?: CmsTextStyle) {
  return style?.mobileSize || style?.desktopSize ? 'cms-text-style' : ''
}

export function imageStyle(image?: CmsImage | {display?: CmsImage['display']}): CmsProperties | undefined {
  const display = image?.display
  if (!display) return undefined
  const margin = display.alignment === 'left' ? '0 auto 0 0' : display.alignment === 'right' ? '0 0 0 auto' : '0 auto'
  const result: CmsProperties = {}
  if (display.mobileWidth) result['--cms-image-width-mobile'] = `${display.mobileWidth}%`
  if (display.desktopWidth) result['--cms-image-width-desktop'] = `${display.desktopWidth}%`
  if (display.mobileHeight) result['--cms-image-height-mobile'] = `${display.mobileHeight}px`
  if (display.desktopHeight) result['--cms-image-height-desktop'] = `${display.desktopHeight}px`
  if (display.fit) result.objectFit = display.fit
  if (display.cornerRadius !== undefined) result.borderRadius = `${display.cornerRadius}px`
  if (display.alignment) result.margin = margin
  return result
}

export function imageSizeClass(image?: CmsImage | {display?: CmsImage['display']}) {
  const display = image?.display
  return display?.mobileWidth || display?.desktopWidth || display?.mobileHeight || display?.desktopHeight
    ? 'cms-managed-image'
    : ''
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

export function siteTypographyClasses(styles?: {headingStyle?: CmsTextStyle; bodyStyle?: CmsTextStyle; labelStyle?: CmsTextStyle}) {
  const classes = ['cms-site-root']
  for (const [name, style] of [['heading', styles?.headingStyle], ['body', styles?.bodyStyle], ['label', styles?.labelStyle]] as const) {
    if (!style) continue
    if (style.mobileSize || style.desktopSize) classes.push(`cms-${name}-size`)
    if (style.fontFamily) classes.push(`cms-${name}-font`)
    if (style.color) classes.push(`cms-${name}-color`)
    if (style.weight) classes.push(`cms-${name}-weight`)
    if (style.alignment) classes.push(`cms-${name}-alignment`)
  }
  return classes.join(' ')
}
