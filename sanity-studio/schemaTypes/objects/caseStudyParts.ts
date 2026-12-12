import {defineArrayMember, defineField, defineType} from 'sanity'

// Building blocks for chaptered case studies (first used by ALX Arabia, Chapter 01).

export const caseMedia = defineType({
  name: 'caseMedia',
  title: 'Case study media',
  type: 'object',
  fields: [
    defineField({name: 'kind', title: 'Type', type: 'string', options: {list: ['image', 'video'], layout: 'radio'}, initialValue: 'image', validation: (rule) => rule.required()}),
    defineField({name: 'image', title: 'Image', type: 'image', options: {hotspot: true}, hidden: ({parent}) => parent?.kind !== 'image'}),
    defineField({name: 'video', title: 'Video (MP4, H.264)', type: 'file', options: {accept: 'video/mp4'}, hidden: ({parent}) => parent?.kind !== 'video'}),
    defineField({name: 'poster', title: 'Video poster', type: 'image', hidden: ({parent}) => parent?.kind !== 'video'}),
    defineField({name: 'alt', title: 'Alternative text', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
    defineField({
      name: 'aspect',
      title: 'Format',
      type: 'string',
      options: {list: [
        {title: 'Square 1:1', value: 'square'},
        {title: 'Story / reel 9:16', value: 'portrait'},
        {title: 'Landscape', value: 'landscape'},
        {title: 'Banner 4:1', value: 'banner'},
        {title: 'Full page (tall)', value: 'tall'},
      ]},
      initialValue: 'square',
    }),
    defineField({name: 'hasSound', title: 'Video has meaningful sound (show sound toggle)', type: 'boolean', initialValue: false}),
    defineField({name: 'hideOnMobile', title: 'Hide on phones', type: 'boolean', initialValue: false}),
    defineField({
      name: 'status',
      title: 'Asset status (internal)',
      type: 'string',
      options: {list: [
        {title: 'Proposed concept', value: 'concept'},
        {title: 'Review stage', value: 'review'},
        {title: 'Final / approved artwork', value: 'approved'},
        {title: 'Published (confirmed live)', value: 'published'},
      ]},
    }),
    defineField({name: 'date', title: 'Asset date (e.g. 2023-01)', type: 'string'}),
    defineField({name: 'source', title: 'Source / attribution note (internal)', type: 'text', rows: 2}),
  ],
  preview: {select: {title: 'alt', subtitle: 'caption', media: 'image'}},
})

export const caseMetric = defineType({
  name: 'caseMetric',
  title: 'Metric',
  type: 'object',
  fields: [
    defineField({name: 'value', title: 'Value (as displayed)', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'context', title: 'Context (campaign, channel, unit cost)', type: 'string'}),
    defineField({name: 'source', title: 'Source (internal)', type: 'string'}),
  ],
  preview: {select: {title: 'value', subtitle: 'label'}},
})

const caseNote = defineArrayMember({
  type: 'object',
  name: 'caseNote',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'meta', title: 'Meta line', type: 'string'}),
    defineField({name: 'body', title: 'Text', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'title', subtitle: 'meta'}},
})

// Fields every case-study section shares: visibility, theme, copy, motion and phone options.
const sectionFields = [
  defineField({name: 'internalTitle', title: 'Internal name', type: 'string', validation: (rule) => rule.required()}),
  defineField({name: 'hidden', title: 'Hide this section', type: 'boolean', initialValue: false}),
  defineField({name: 'hideOnMobile', title: 'Hide on phones', type: 'boolean', initialValue: false}),
  defineField({name: 'anchorId', title: 'Anchor ID', type: 'string'}),
  defineField({
    name: 'theme',
    title: 'Background',
    type: 'string',
    options: {list: [
      {title: 'Paper (3KG white)', value: 'paper'},
      {title: 'Ink (3KG black)', value: 'ink'},
      {title: 'Client brand colour', value: 'brand'},
    ], layout: 'radio'},
    initialValue: 'paper',
  }),
  defineField({name: 'label', title: 'Section label', type: 'string'}),
  defineField({name: 'heading', title: 'Heading', type: 'string'}),
  defineField({name: 'intro', title: 'Intro text', type: 'text', rows: 4}),
  defineField({
    name: 'motion',
    title: 'Animation',
    type: 'object',
    options: {collapsible: true, collapsed: true},
    fields: [
      defineField({name: 'intensity', title: 'Intensity', type: 'string', options: {list: ['none', 'subtle', 'expressive'], layout: 'radio'}, initialValue: 'subtle'}),
      defineField({name: 'duration', title: 'Reveal duration (seconds)', type: 'number', initialValue: 0.8, validation: (rule) => rule.min(0).max(3)}),
      defineField({name: 'scrollLength', title: 'Scroll length for pinned sequences (screen heights)', type: 'number', initialValue: 2.5, validation: (rule) => rule.min(1).max(10)}),
    ],
  }),
]

const section = (name: string, title: string, fields: ReturnType<typeof defineField>[]) =>
  defineType({
    name,
    title,
    type: 'object',
    fields: [...sectionFields, ...fields],
    preview: {select: {title: 'internalTitle', subtitle: 'heading', hidden: 'hidden'}, prepare: ({title, subtitle, hidden}) => ({title: `${hidden ? '(hidden) ' : ''}${title}`, subtitle})},
  })

const mediaList = (name: string, title: string) => defineField({name, title, type: 'array', of: [defineArrayMember({type: 'caseMedia'})]})

export const caseOpening = section('caseOpening', 'A · Opening', [
  defineField({name: 'title', title: 'Display title', type: 'string', validation: (rule) => rule.required()}),
  defineField({name: 'subtitle', title: 'Subtitle', type: 'string'}),
  defineField({name: 'background', title: 'Background media', type: 'caseMedia'}),
  defineField({name: 'credits', title: 'Credits', type: 'array', of: [caseNote]}),
])

export const caseEditorial = section('caseEditorial', 'Editorial text', [
  defineField({name: 'paragraphs', title: 'Paragraphs', type: 'array', of: [defineArrayMember({type: 'text', rows: 4})]}),
  mediaList('media', 'Media'),
])

export const caseMarket = section('caseMarket', 'B · Market & strategy', [
  defineField({name: 'factsHeading', title: 'Market facts heading', type: 'string'}),
  defineField({name: 'facts', title: 'Market facts', type: 'array', of: [defineArrayMember({type: 'caseMetric'})]}),
  defineField({name: 'factsSource', title: 'Facts source line', type: 'string'}),
  defineField({name: 'personasHeading', title: 'Personas heading', type: 'string'}),
  defineField({name: 'personas', title: 'Personas', type: 'array', of: [caseNote]}),
  defineField({name: 'competitorsHeading', title: 'Competition heading', type: 'string'}),
  defineField({name: 'competitors', title: 'Competitors', type: 'array', of: [caseNote]}),
  defineField({name: 'phasesHeading', title: 'Strategy phases heading', type: 'string'}),
  defineField({name: 'phases', title: 'Strategy phases', type: 'array', of: [caseNote]}),
  defineField({name: 'principles', title: 'Planned ratios / principles', type: 'array', of: [caseNote]}),
])

export const caseConcept = section('caseConcept', 'B · Creative concept', [
  defineField({name: 'lineLatin', title: 'Concept line (English)', type: 'string'}),
  defineField({name: 'lineArabic', title: 'Concept line (Arabic)', type: 'string'}),
  defineField({name: 'body', title: 'Text', type: 'array', of: [defineArrayMember({type: 'text', rows: 3})]}),
  defineField({name: 'artwork', title: 'Artwork proving the concept', type: 'caseMedia'}),
])

export const caseJourney = section('caseJourney', 'C · Digital journey', [
  defineField({name: 'objectivesHeading', title: 'Objectives heading', type: 'string'}),
  defineField({name: 'objectives', title: 'Objectives', type: 'array', of: [defineArrayMember({type: 'string'})]}),
  defineField({name: 'page', title: 'Full-page screenshot', type: 'caseMedia'}),
  defineField({name: 'pageAddress', title: 'Address shown in the browser bar', type: 'string'}),
  defineField({name: 'scrollHint', title: 'Scroll hint', type: 'string'}),
  defineField({name: 'iterationsHeading', title: 'Iterations heading', type: 'string'}),
  mediaList('iterations', 'Design iterations'),
])

export const caseEcosystem = section('caseEcosystem', 'D · Campaign ecosystem', [
  defineField({
    name: 'groups',
    title: 'Groups',
    type: 'array',
    of: [defineArrayMember({
      type: 'object',
      name: 'caseMediaGroup',
      fields: [
        defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
        defineField({name: 'meta', title: 'Meta line', type: 'string'}),
        mediaList('media', 'Media'),
      ],
      preview: {select: {title: 'title', subtitle: 'meta'}},
    })],
  }),
  defineField({name: 'countSuffix', title: 'Counter text (after the number of pieces shown)', type: 'string'}),
])

export const caseLocalization = section('caseLocalization', 'D · Localization pairs', [
  defineField({
    name: 'pairs',
    title: 'Pairs',
    type: 'array',
    of: [defineArrayMember({
      type: 'object',
      name: 'caseComparePair',
      fields: [
        defineField({name: 'before', title: 'First version', type: 'caseMedia'}),
        defineField({name: 'beforeLabel', title: 'First label', type: 'string'}),
        defineField({name: 'after', title: 'Second version', type: 'caseMedia'}),
        defineField({name: 'afterLabel', title: 'Second label', type: 'string'}),
        defineField({name: 'note', title: 'Note', type: 'text', rows: 2}),
      ],
      preview: {select: {title: 'beforeLabel', subtitle: 'afterLabel'}},
    })],
  }),
])

export const caseChannels = section('caseChannels', 'E · Channels', [
  defineField({
    name: 'channels',
    title: 'Channels',
    type: 'array',
    of: [defineArrayMember({
      type: 'object',
      name: 'caseChannel',
      fields: [
        defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
        defineField({name: 'meta', title: 'Meta line', type: 'string'}),
        defineField({name: 'body', title: 'Text', type: 'text', rows: 4}),
        defineField({name: 'points', title: 'Points', type: 'array', of: [caseNote]}),
        mediaList('media', 'Media'),
      ],
      preview: {select: {title: 'title', subtitle: 'meta'}},
    })],
  }),
])

export const caseImpact = section('caseImpact', 'F · Impact', [
  defineField({name: 'period', title: 'Period & source line', type: 'string'}),
  defineField({name: 'metrics', title: 'Headline metrics', type: 'array', of: [defineArrayMember({type: 'caseMetric'})]}),
  defineField({name: 'breakdownHeading', title: 'Breakdown heading', type: 'string'}),
  defineField({
    name: 'breakdown',
    title: 'Breakdown rows',
    type: 'array',
    of: [defineArrayMember({
      type: 'object',
      name: 'caseBreakdownRow',
      fields: [
        defineField({name: 'name', title: 'Name', type: 'string'}),
        defineField({name: 'channel', title: 'Channel', type: 'string'}),
        defineField({name: 'figures', title: 'Figures', type: 'array', of: [defineArrayMember({type: 'caseMetric'})]}),
      ],
      preview: {select: {title: 'name', subtitle: 'channel'}},
    })],
  }),
  defineField({name: 'footnote', title: 'Footnote', type: 'text', rows: 3}),
])

export const caseTransition = section('caseTransition', 'G · Next chapter', [
  defineField({name: 'nextLabel', title: 'Next chapter label', type: 'string'}),
  defineField({name: 'nextTitle', title: 'Next chapter title', type: 'string'}),
  defineField({name: 'body', title: 'Text', type: 'text', rows: 3}),
  defineField({name: 'media', title: 'Media', type: 'caseMedia'}),
  defineField({name: 'links', title: 'Links', type: 'array', of: [defineArrayMember({type: 'link'})]}),
])

export const caseStudyPartTypes = [
  caseMedia,
  caseMetric,
  caseOpening,
  caseEditorial,
  caseMarket,
  caseConcept,
  caseJourney,
  caseEcosystem,
  caseLocalization,
  caseChannels,
  caseImpact,
  caseTransition,
]
