import {defineField, defineType} from 'sanity'

export const sectionReference = defineType({
  name: 'sectionReference',
  title: 'Existing website section',
  type: 'object',
  fields: [
    defineField({
      name: 'sectionType',
      title: 'Section',
      type: 'string',
      options: {
        list: [
          {title: 'Hero', value: 'hero'},
          {title: 'About', value: 'about'},
          {title: 'Six connected disciplines', value: 'disciplines'},
          {title: 'Selected work', value: 'work'},
          {title: 'Clients', value: 'clients'},
          {title: 'Team', value: 'team'},
        ],
        layout: 'dropdown',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'hidden',
      title: 'Hide this section',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: {title: 'sectionType', hidden: 'hidden'},
    prepare: ({title, hidden}) => ({
      title: title ? `${String(title).charAt(0).toUpperCase()}${String(title).slice(1)}` : 'Choose a section',
      subtitle: hidden ? 'Hidden from website' : 'Visible on website',
    }),
  },
})
