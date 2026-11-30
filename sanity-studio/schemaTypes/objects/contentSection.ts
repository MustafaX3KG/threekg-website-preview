import {defineArrayMember, defineField, defineType} from 'sanity'

export const contentSection = defineType({
  name: 'contentSection',
  title: 'Custom content section',
  type: 'object',
  fields: [
    defineField({name: 'internalTitle', title: 'Internal name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'hidden', title: 'Hide this section', type: 'boolean', initialValue: false}),
    defineField({name: 'anchorId', title: 'Section anchor ID', type: 'slug', options: {source: 'internalTitle'}}),
    defineField({
      name: 'theme',
      title: 'Color theme',
      type: 'string',
      options: {list: [
        {title: 'White', value: 'light'},
        {title: 'Gray', value: 'gray'},
        {title: 'Black', value: 'dark'},
      ], layout: 'radio'},
      initialValue: 'light',
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      options: {list: [
        {title: 'Text stacked', value: 'stacked'},
        {title: 'Text and media split', value: 'split'},
        {title: 'Full-width media', value: 'media'},
      ], layout: 'radio'},
      initialValue: 'stacked',
    }),
    defineField({name: 'label', title: 'Small label', type: 'string'}),
    defineField({name: 'labelStyle', title: 'Label appearance', type: 'textStyle'}),
    defineField({name: 'heading', title: 'Heading', type: 'string'}),
    defineField({name: 'headingStyle', title: 'Heading appearance', type: 'textStyle'}),
    defineField({name: 'paragraphs', title: 'Paragraphs', type: 'array', of: [defineArrayMember({type: 'text', rows: 4})]}),
    defineField({name: 'bodyStyle', title: 'Paragraph appearance', type: 'textStyle'}),
    defineField({name: 'image', title: 'Image', type: 'imageWithAlt'}),
    defineField({name: 'video', title: 'Video', type: 'file', options: {accept: 'video/*'}}),
    defineField({name: 'videoPoster', title: 'Video poster', type: 'imageWithAlt'}),
    defineField({name: 'cta', title: 'Call-to-action link', type: 'link'}),
  ],
  preview: {
    select: {title: 'internalTitle', subtitle: 'heading', media: 'image', hidden: 'hidden'},
    prepare: ({title, subtitle, media, hidden}) => ({
      title: title || 'Custom section',
      subtitle: hidden ? 'Hidden from website' : subtitle,
      media,
    }),
  },
})
