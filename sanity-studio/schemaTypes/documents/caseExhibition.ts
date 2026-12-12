import {defineArrayMember, defineField, defineType} from 'sanity'
import {exhibitionSectionTypes} from '../objects/exhibitionParts'

const hex = (name: string, title: string) =>
  defineField({name, title, type: 'string', validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'})})

// An art-directed case study page served at /work/<slug>/ by react-site/src/exhibition.
export const caseExhibition = defineType({
  name: 'caseExhibition',
  title: 'Case exhibition',
  type: 'document',
  groups: [
    {name: 'content', title: 'Sections', default: true},
    {name: 'settings', title: 'Settings and SEO'},
  ],
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', group: 'settings', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'Slug', type: 'slug', group: 'settings', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({
      name: 'approval',
      title: 'Approval',
      type: 'string',
      group: 'settings',
      description: 'Preview pages are noindex and show review notes. Set to approved only after creative and rights sign-off.',
      options: {list: [{title: 'Preview (noindex)', value: 'preview'}, {title: 'Approved', value: 'approved'}], layout: 'radio'},
      initialValue: 'preview',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'object',
      group: 'settings',
      fields: [
        {name: 'title', title: 'Title', type: 'string'},
        {name: 'description', title: 'Description', type: 'text', rows: 2},
        {name: 'image', title: 'Share image', type: 'image'},
      ],
    }),
    defineField({
      name: 'titleBlock',
      title: 'Title block',
      type: 'object',
      group: 'settings',
      fields: [
        {name: 'client', title: 'Client', type: 'string'},
        {name: 'location', title: 'Location', type: 'string'},
        {name: 'drawnBy', title: 'Drawn by', type: 'string'},
      ],
    }),
    defineField({
      name: 'palette',
      title: 'Palette',
      type: 'object',
      group: 'settings',
      options: {collapsible: true, collapsed: true},
      fields: [hex('paper', 'Paper'), hex('ink', 'Ink'), hex('navy', 'Navy'), hex('sky', 'Sky'), hex('marker', 'Marker'), hex('night', 'Night')],
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      group: 'content',
      description: 'Drag to reorder. Each section can be hidden, hidden on phones or kept for private review.',
      of: exhibitionSectionTypes.map((type) => defineArrayMember({type: type.name})),
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'approval'}},
})
