import {defineArrayMember, defineField, defineType, type StringRule} from 'sanity'

const hex = (rule: StringRule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'})

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case study chapter',
  type: 'document',
  groups: [
    {name: 'content', title: 'Sections', default: true},
    {name: 'meta', title: 'Page & SEO'},
    {name: 'look', title: 'Appearance'},
  ],
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', group: 'meta', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'URL slug (/work/<slug>/)', type: 'slug', group: 'meta', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({name: 'project', title: 'Work project card', type: 'reference', to: [{type: 'project'}], group: 'meta'}),
    defineField({name: 'chapterNumber', title: 'Chapter number', type: 'string', group: 'meta'}),
    defineField({name: 'chapterTitle', title: 'Chapter title', type: 'string', group: 'meta'}),
    defineField({
      name: 'approval',
      title: 'Approval stage',
      type: 'string',
      group: 'meta',
      description: 'Pages stay "preview" until the creative direction is approved.',
      options: {list: ['preview', 'approved'], layout: 'radio'},
      initialValue: 'preview',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'object',
      group: 'meta',
      fields: [
        defineField({name: 'title', title: 'Page title', type: 'string'}),
        defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
        defineField({name: 'image', title: 'Share image', type: 'image'}),
      ],
    }),
    defineField({
      name: 'nav',
      title: 'Top bar',
      type: 'object',
      group: 'meta',
      fields: [
        defineField({name: 'label', title: 'Centre label', type: 'string'}),
        defineField({name: 'backLink', title: 'Back link', type: 'link'}),
      ],
    }),
    defineField({
      name: 'palette',
      title: 'Client brand colours',
      type: 'object',
      group: 'look',
      description: 'Used by sections set to "Client brand colour". Paper and ink come from the 3KG tokens.',
      fields: [
        defineField({name: 'background', title: 'Brand background', type: 'string', validation: hex}),
        defineField({name: 'foreground', title: 'Brand text', type: 'string', validation: hex}),
        defineField({name: 'accent', title: 'Brand accent', type: 'string', validation: hex}),
      ],
    }),
    defineField({
      name: 'sections',
      title: 'Sections (drag to reorder)',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({type: 'caseOpening'}),
        defineArrayMember({type: 'caseEditorial'}),
        defineArrayMember({type: 'caseMarket'}),
        defineArrayMember({type: 'caseConcept'}),
        defineArrayMember({type: 'caseJourney'}),
        defineArrayMember({type: 'caseEcosystem'}),
        defineArrayMember({type: 'caseLocalization'}),
        defineArrayMember({type: 'caseChannels'}),
        defineArrayMember({type: 'caseImpact'}),
        defineArrayMember({type: 'caseTransition'}),
      ],
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'chapterTitle'}},
})
