import {defineArrayMember, defineField, defineType} from 'sanity'

export const homepage = defineType({
  name: 'homepage',
  title: 'Homepage',
  type: 'document',
  fields: [
    defineField({name: 'internalTitle', title: 'Internal title', type: 'string', initialValue: '3KG Homepage', readOnly: true}),
    defineField({
      name: 'sections',
      title: 'Page sections',
      description: 'Drag to reorder. Add an existing section or create a new custom content section.',
      type: 'array',
      of: [
        defineArrayMember({type: 'sectionReference'}),
        defineArrayMember({type: 'contentSection'}),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'heroSlides',
      title: 'Hero slides',
      type: 'array',
      validation: (rule) => rule.required().min(1).max(3),
      of: [defineArrayMember({
        name: 'heroSlide',
        title: 'Hero slide',
        type: 'object',
        fields: [
          defineField({name: 'heading', title: 'Headline', type: 'string', validation: (rule) => rule.required()}),
          defineField({name: 'headingStyle', title: 'Headline appearance', type: 'textStyle'}),
          defineField({name: 'video', title: 'Background video', type: 'file', options: {accept: 'video/*'}}),
          defineField({name: 'poster', title: 'Poster / mobile fallback', type: 'imageWithAlt'}),
          defineField({name: 'primaryLink', title: 'Primary link', type: 'link'}),
          defineField({name: 'secondaryLink', title: 'Secondary link', type: 'link'}),
        ],
        preview: {select: {title: 'heading', media: 'poster'}},
      })],
    }),
    defineField({
      name: 'about',
      title: 'About section',
      type: 'object',
      fields: [
        defineField({name: 'label', title: 'Label', type: 'string', initialValue: 'About us'}),
        defineField({name: 'heading', title: 'Heading', type: 'string', validation: (rule) => rule.required()}),
        defineField({name: 'headingStyle', title: 'Heading appearance', type: 'textStyle'}),
        defineField({name: 'italicWord', title: 'Word displayed in italic', type: 'string'}),
        defineField({name: 'paragraphs', title: 'Paragraphs', type: 'array', of: [defineArrayMember({type: 'text', rows: 3})]}),
        defineField({name: 'bodyStyle', title: 'Paragraph appearance', type: 'textStyle'}),
        defineField({name: 'link', title: 'Section link', type: 'link'}),
      ],
    }),
    defineField({name: 'disciplinesHeading', title: 'Disciplines heading', type: 'string', initialValue: 'Six connected disciplines.'}),
    defineField({name: 'disciplinesHeadingStyle', title: 'Disciplines heading appearance', type: 'textStyle'}),
    defineField({name: 'selectedWorkHeading', title: 'Work heading', type: 'string', initialValue: 'Selected work.'}),
    defineField({name: 'selectedWorkHeadingStyle', title: 'Work heading appearance', type: 'textStyle'}),
    defineField({name: 'clientsHeading', title: 'Clients heading', type: 'string', initialValue: 'Clients.'}),
    defineField({name: 'clientsHeadingStyle', title: 'Clients heading appearance', type: 'textStyle'}),
    defineField({name: 'teamHeading', title: 'Team heading', type: 'string', initialValue: 'The people behind 3KG.'}),
    defineField({name: 'teamPhoto', title: 'Team feature photo', type: 'imageWithAlt'}),
  ],
  preview: {prepare: () => ({title: 'Homepage'})},
})
