import {defineArrayMember, defineField, defineType} from 'sanity'

export const discipline = defineType({
  name: 'discipline',
  title: 'Discipline',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'category',
      title: 'Category key',
      type: 'string',
      options: {list: ['brand', 'design', 'campaigns', 'production', 'tech', 'xperience']},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.required().integer().min(1)}),
    defineField({name: 'services', title: 'Services', type: 'array', of: [defineArrayMember({type: 'string'})], validation: (rule) => rule.required().min(1)}),
  ],
  orderings: [{title: 'Display order', name: 'displayOrder', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'category'}},
})
