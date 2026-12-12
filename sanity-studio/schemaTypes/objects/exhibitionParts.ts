import {defineArrayMember, defineField, defineType, type FieldDefinition} from 'sanity'

// Building blocks of a `caseExhibition` page (react-site/src/exhibition). Field names match
// react-site/src/data/exhibition.ts so the local fixture imports as a draft without mapping.

export const exStatusOptions = [
  {title: 'Cleared for publication', value: 'approved'},
  {title: 'In review', value: 'review'},
  {title: 'Rights to check', value: 'rights-check'},
  {title: 'Draft or exploration (process only)', value: 'draft'},
  {title: 'Fact to verify', value: 'unverified'},
  {title: 'Review only, never public', value: 'reserve'},
]

const status = (name = 'status', title = 'Status') =>
  defineField({name, title, type: 'string', options: {list: exStatusOptions}, initialValue: 'review'})
const statusNote = (name = 'statusNote') =>
  defineField({name, title: 'Status note', type: 'string', description: 'What still needs checking. Shown only in review mode.'})
const media = (name: string, title: string) => defineField({name, title, type: 'exMedia'})
const mediaList = (name: string, title: string) => defineField({name, title, type: 'array', of: [defineArrayMember({type: 'exMedia'})]})
const steps = defineField({name: 'steps', title: 'Steps', type: 'array', of: [defineArrayMember({type: 'exStep'})]})
const paragraphs = (name = 'paragraphs', title = 'Paragraphs') =>
  defineField({name, title, type: 'array', of: [defineArrayMember({type: 'text', rows: 3})]})

export const exMedia = defineType({
  name: 'exMedia',
  title: 'Media',
  type: 'object',
  fieldsets: [
    {name: 'provenance', title: 'Source, rights and status', options: {collapsible: true}},
    {name: 'playback', title: 'Film playback', options: {collapsible: true, collapsed: true}},
    {name: 'crop', title: 'Framing', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'kind',
      title: 'Kind',
      type: 'string',
      options: {list: ['image', 'video', 'vector'], layout: 'radio', direction: 'horizontal'},
      initialValue: 'image',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      hidden: ({parent}) => parent?.kind !== 'image',
      validation: (rule) => rule.custom((value, {parent}) => ((parent as {kind?: string})?.kind === 'image' && !value ? 'Add the image' : true)),
    }),
    defineField({
      name: 'file',
      title: 'File',
      type: 'file',
      description: 'MP4 for films. For vectors, the exact SVG exported from the master artwork: never a redraw.',
      options: {accept: 'video/mp4,image/svg+xml'},
      hidden: ({parent}) => parent?.kind === 'image',
      validation: (rule) => rule.custom((value, {parent}) => ((parent as {kind?: string})?.kind !== 'image' && !value ? 'Add the file' : true)),
    }),
    defineField({name: 'poster', title: 'Poster frame', type: 'image', hidden: ({parent}) => parent?.kind !== 'video'}),
    defineField({name: 'width', title: 'Width (px)', type: 'number', description: 'Films and vectors only; images report their own size.', hidden: ({parent}) => parent?.kind === 'image'}),
    defineField({name: 'height', title: 'Height (px)', type: 'number', hidden: ({parent}) => parent?.kind === 'image'}),
    defineField({name: 'alt', title: 'Alternative text', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
    defineField({name: 'credit', title: 'Credit', type: 'string', fieldset: 'provenance'}),
    defineField({name: 'source', title: 'Original file or archive link', type: 'string', fieldset: 'provenance'}),
    defineField({name: 'date', title: 'Date', type: 'string', fieldset: 'provenance'}),
    {...status(), fieldset: 'provenance'} as FieldDefinition,
    {...statusNote(), fieldset: 'provenance'} as FieldDefinition,
    defineField({name: 'hasSound', title: 'Has sound', type: 'boolean', fieldset: 'playback'}),
    defineField({name: 'clipStart', title: 'Loop from (seconds)', type: 'number', fieldset: 'playback'}),
    defineField({name: 'clipEnd', title: 'Loop to (seconds)', type: 'number', fieldset: 'playback'}),
    defineField({name: 'focus', title: 'Focus point', type: 'string', description: 'CSS object-position, e.g. "50% 30%".', fieldset: 'crop'}),
    defineField({name: 'mobileFocus', title: 'Focus point on phones', type: 'string', fieldset: 'crop'}),
  ],
  preview: {
    select: {title: 'alt', subtitle: 'status', media: 'image', poster: 'poster'},
    prepare: ({title, subtitle, media, poster}) => ({title, subtitle, media: media ?? poster}),
  },
})

export const exMotion = defineType({
  name: 'exMotion',
  title: 'Motion',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'intensity',
      title: 'Intensity',
      type: 'string',
      options: {list: [{title: 'Full sequence', value: 'full'}, {title: 'Subtle', value: 'subtle'}, {title: 'None (static layout)', value: 'none'}], layout: 'radio'},
      initialValue: 'full',
    }),
    defineField({name: 'runway', title: 'Scroll length on desktop (viewport heights)', type: 'number', validation: (rule) => rule.min(150).max(800)}),
    defineField({name: 'mobileRunway', title: 'Scroll length on phones (viewport heights)', type: 'number', validation: (rule) => rule.min(150).max(800)}),
  ],
})

export const exStep = defineType({
  name: 'exStep',
  title: 'Step',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Label', type: 'string'}),
    defineField({name: 'body', title: 'Text', type: 'text', rows: 3, validation: (rule) => rule.required()}),
    defineField({name: 'media', title: 'Media (process films only)', type: 'exMedia'}),
  ],
  preview: {select: {title: 'label', subtitle: 'body'}},
})

// Shared by every section: what it is called in the Studio, whether and where it shows, and how it looks.
const base: FieldDefinition[] = [
  defineField({name: 'internalTitle', title: 'Internal title', type: 'string', validation: (rule) => rule.required()}),
  defineField({name: 'heading', title: 'Heading', type: 'string'}),
  defineField({name: 'sheetTitle', title: 'Title-block name', type: 'string', description: 'Short name in the sheet index.', fieldset: 'display'}),
  defineField({name: 'anchorId', title: 'Anchor id', type: 'string', fieldset: 'display'}),
  defineField({name: 'theme', title: 'Theme', type: 'string', options: {list: ['limewash', 'night', 'navy'], layout: 'radio', direction: 'horizontal'}, initialValue: 'limewash', fieldset: 'display'}),
  defineField({name: 'hidden', title: 'Hide this section', type: 'boolean', fieldset: 'display'}),
  defineField({name: 'hideOnMobile', title: 'Hide on phones', type: 'boolean', fieldset: 'display'}),
  defineField({name: 'reviewOnly', title: 'Private review only', type: 'boolean', description: 'Shown only in preview with ?reserve=1. Never public.', fieldset: 'display'}),
  defineField({name: 'motion', title: 'Motion', type: 'exMotion', fieldset: 'display'}),
]

const section = (name: string, title: string, fields: FieldDefinition[]) =>
  defineType({
    name,
    title,
    type: 'object',
    fieldsets: [{name: 'display', title: 'Display and motion', options: {collapsible: true, collapsed: true}}],
    fields: [...base, ...fields],
    preview: {
      select: {title: 'internalTitle', hidden: 'hidden', reviewOnly: 'reviewOnly'},
      prepare: (value) => ({
        title: value.title,
        subtitle: [title, value.hidden && 'hidden', value.reviewOnly && 'review only'].filter(Boolean).join(' · '),
      }),
    },
  })

export const exOpening = section('exOpening', 'Opening', [
  defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
  defineField({name: 'standfirst', title: 'Standfirst', type: 'text', rows: 3}),
  media('film', 'Film'),
  defineField({name: 'soundLabel', title: 'Sound button label', type: 'string'}),
])

export const exChapter = section('exChapter', 'Chapter', [
  paragraphs(),
  defineField({name: 'figures', title: 'Figures', type: 'array', of: [defineArrayMember({type: 'object', name: 'exFigure', fields: [{name: 'value', type: 'string', title: 'Value'}, {name: 'label', type: 'string', title: 'Label'}]})]}),
  media('media', 'Media'),
  defineField({name: 'asideHeading', title: 'Aside heading', type: 'string'}),
  paragraphs('asideParagraphs', 'Aside paragraphs'),
  media('asideMedia', 'Aside media'),
  defineField({name: 'quoteArabic', title: 'Proverb (Arabic)', type: 'string'}),
  defineField({name: 'quoteTranslation', title: 'Proverb (translation)', type: 'string'}),
  media('portrait', 'Portrait'),
])

export const exRegisteredDrawing = section('exRegisteredDrawing', 'Plan to mark (registered drawing)', [
  steps,
  mediaList('layers', 'Sketch layers, in order'),
  media('mark', 'Mark (exact vector master)'),
  defineField({name: 'registration', title: 'Room share of each layer', type: 'number', description: 'Fraction of a layer the room square fills, so the mark lands on it (0–1).', validation: (rule) => rule.min(0.2).max(1)}),
  defineField({name: 'solidLabel', title: 'Solid label', type: 'string'}),
  defineField({name: 'voidLabel', title: 'Void label', type: 'string'}),
  defineField({name: 'note', title: 'Footnote', type: 'text', rows: 2}),
  defineField({name: 'compareHeading', title: 'Compare heading', type: 'string'}),
  defineField({name: 'compareBody', title: 'Compare text', type: 'text', rows: 2}),
  media('echo', 'Echo film'),
  defineField({name: 'echoCaption', title: 'Echo caption', type: 'string'}),
])

export const exElevation = section('exElevation', 'Plan to elevation', [
  steps,
  media('planMark', 'Square master (vector)'),
  media('elevationMark', 'Extended master (vector)'),
  defineField({name: 'planLabel', title: 'Square label', type: 'string'}),
  defineField({name: 'elevationLabel', title: 'Extended label', type: 'string'}),
  media('photo', 'Frontage photograph'),
  defineField({
    name: 'signBox',
    title: 'Sign position in the photograph (%)',
    type: 'object',
    description: 'Where the sign artwork sits, as a percentage of the photo, so the elevation lands on it.',
    fields: [
      {name: 'left', title: 'Left', type: 'number'},
      {name: 'top', title: 'Top', type: 'number'},
      {name: 'width', title: 'Width', type: 'number'},
    ],
  }),
])

export const exSpecimen = section('exSpecimen', 'Specimen sheet', [
  defineField({name: 'intro', title: 'Intro', type: 'text', rows: 3}),
  defineField({
    name: 'elements',
    title: 'Elements',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'exElement',
        fields: [
          {name: 'media', title: 'Artwork', type: 'exMedia'},
          {name: 'arabic', title: 'Arabic', type: 'string'},
          {name: 'translation', title: 'Translation', type: 'string'},
          {name: 'note', title: 'Note', type: 'string'},
        ],
        preview: {select: {title: 'arabic', subtitle: 'translation', media: 'media.image'}},
      }),
    ],
  }),
  defineField({name: 'roomHeading', title: 'Room heading', type: 'string'}),
  mediaList('room', 'Room gallery'),
])

export const exProcessFilm = section('exProcessFilm', 'Process and film', [
  defineField({name: 'intro', title: 'Intro', type: 'text', rows: 3}),
  defineField({name: 'credit', title: 'Credit line', type: 'string'}),
  steps,
  media('film', 'Film'),
  mediaList('finals', 'Finished work'),
])

export const exMenu = section('exMenu', 'Menu and feed', [
  defineField({name: 'intro', title: 'Intro', type: 'text', rows: 3}),
  defineField({
    name: 'dishes',
    title: 'Dishes',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'exDish',
        fields: [
          {name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required()},
          {name: 'nameArabic', title: 'Name (Arabic)', type: 'string'},
          {name: 'note', title: 'Note', type: 'text', rows: 2},
          status('noteStatus', 'Note status') as FieldDefinition,
          statusNote('noteStatusNote') as FieldDefinition,
          {name: 'media', title: 'Photograph', type: 'exMedia'},
        ],
        preview: {select: {title: 'name', subtitle: 'nameArabic', media: 'media.image'}},
      }),
    ],
  }),
  defineField({name: 'feedHeading', title: 'Feed heading', type: 'string'}),
  defineField({
    name: 'periods',
    title: 'Strategy periods',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'exPeriod',
        fields: [
          {name: 'label', title: 'Label (e.g. year)', type: 'string', validation: (rule) => rule.required()},
          {name: 'title', title: 'Title', type: 'string'},
          {name: 'body', title: 'Text', type: 'text', rows: 3},
          {name: 'tags', title: 'Hashtags and territories', type: 'array', of: [{type: 'string'}]},
          status() as FieldDefinition,
          statusNote() as FieldDefinition,
          {name: 'media', title: 'Media', type: 'array', of: [{type: 'exMedia'}]},
        ],
        preview: {select: {title: 'label', subtitle: 'title'}},
      }),
    ],
  }),
])

export const exCoda = section('exCoda', 'Coda', [
  defineField({name: 'lines', title: 'Closing lines', type: 'array', of: [defineArrayMember({type: 'string'})]}),
  paragraphs(),
  defineField({
    name: 'timeline',
    title: 'Timeline',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'exTimelineItem',
        fields: [{name: 'label', title: 'Label', type: 'string'}, {name: 'body', title: 'Text', type: 'string'}, status() as FieldDefinition, statusNote() as FieldDefinition],
        preview: {select: {title: 'label', subtitle: 'body'}},
      }),
    ],
  }),
  defineField({
    name: 'credits',
    title: 'Credits',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'exCredit',
        fields: [{name: 'role', title: 'Role', type: 'string'}, {name: 'value', title: 'Credit', type: 'string'}, status() as FieldDefinition],
        preview: {select: {title: 'role', subtitle: 'value'}},
      }),
    ],
  }),
  defineField({name: 'pressHeading', title: 'Press heading', type: 'string'}),
  defineField({name: 'pressNote', title: 'Press note', type: 'string'}),
  defineField({
    name: 'press',
    title: 'Independent coverage',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        name: 'exPress',
        fields: [
          {name: 'outlet', title: 'Outlet', type: 'string', validation: (rule) => rule.required()},
          {name: 'title', title: 'Title', type: 'string'},
          {name: 'url', title: 'Link', type: 'url', validation: (rule) => rule.required().uri({scheme: ['https', 'http']})},
          {name: 'year', title: 'Year', type: 'string'},
          status() as FieldDefinition,
        ],
        preview: {select: {title: 'outlet', subtitle: 'title'}},
      }),
    ],
  }),
  defineField({name: 'backLabel', title: 'Back link label', type: 'string'}),
  defineField({name: 'backHref', title: 'Back link', type: 'string'}),
])

export const exReserve = section('exReserve', 'Review-only reserve', [
  defineField({name: 'warning', title: 'Warning', type: 'text', rows: 2}),
  mediaList('items', 'Items'),
])

export const exhibitionSectionTypes = [exOpening, exChapter, exRegisteredDrawing, exElevation, exSpecimen, exProcessFilm, exMenu, exCoda, exReserve]
export const exhibitionPartTypes = [exMedia, exMotion, exStep, ...exhibitionSectionTypes]
