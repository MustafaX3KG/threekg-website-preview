import {defineArrayMember, defineField, defineType} from 'sanity'

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'Slug', type: 'slug', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {list: ['brand', 'design', 'campaigns', 'production', 'tech', 'xperience', 'selected-work']},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'featured', title: 'Selected work', type: 'boolean', initialValue: false}),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.integer().min(1)}),
    defineField({name: 'coverImage', title: 'Cover image', type: 'imageWithAlt', validation: (rule) => rule.required()}),
    defineField({name: 'clientLogo', title: 'Client logo', type: 'imageWithAlt'}),
    defineField({name: 'tags', title: 'Services / tags', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({name: 'gallery', title: 'Project gallery', type: 'array', of: [defineArrayMember({type: 'imageWithAlt'})], validation: (rule) => rule.min(1)}),
  ],
  orderings: [{title: 'Display order', name: 'displayOrder', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'category', media: 'coverImage'}},
})
