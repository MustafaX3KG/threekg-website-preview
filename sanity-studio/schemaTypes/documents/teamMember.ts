import {defineField, defineType} from 'sanity'

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'specialty', title: 'Specialty / role', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.required().integer().min(1)}),
    defineField({name: 'photo', title: 'Portrait', type: 'imageWithAlt'}),
    defineField({name: 'bio', title: 'Short bio', type: 'text', rows: 4}),
  ],
  orderings: [{title: 'Display order', name: 'displayOrder', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'specialty', media: 'photo'}},
})
