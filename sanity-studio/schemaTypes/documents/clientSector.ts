import {defineArrayMember, defineField, defineType} from 'sanity'

export const clientSector = defineType({
  name: 'clientSector',
  title: 'Client Sector',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Sector name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.required().integer().min(1)}),
    defineField({
      name: 'clients',
      title: 'Clients',
      type: 'array',
      of: [defineArrayMember({
        name: 'client',
        title: 'Client',
        type: 'object',
        fields: [
          defineField({name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required()}),
          defineField({name: 'logo', title: 'Logo', type: 'imageWithAlt', validation: (rule) => rule.required()}),
          defineField({name: 'website', title: 'Website', type: 'url'}),
        ],
        preview: {select: {title: 'name', media: 'logo'}},
      })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  orderings: [{title: 'Display order', name: 'displayOrder', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name'}},
})
