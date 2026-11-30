import {defineField, defineType} from 'sanity'

export const textStyle = defineType({
  name: 'textStyle',
  title: 'Text appearance',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'fontFamily',
      title: 'Font family',
      type: 'string',
      options: {list: [
        {title: '3KG Sans', value: 'sans'},
        {title: '3KG Mono', value: 'mono'},
        {title: 'System Sans', value: 'system'},
        {title: 'Serif', value: 'serif'},
      ]},
    }),
    defineField({name: 'desktopSize', title: 'Desktop font size (px)', type: 'number', validation: (rule) => rule.min(8).max(400)}),
    defineField({name: 'mobileSize', title: 'Phone font size (px)', type: 'number', validation: (rule) => rule.min(8).max(200)}),
    defineField({name: 'color', title: 'Text color', description: 'Hex, rgb, or CSS color value, for example #121212.', type: 'string'}),
    defineField({name: 'weight', title: 'Font weight', type: 'number', options: {list: [300, 400, 500, 600, 700]}}),
    defineField({name: 'alignment', title: 'Alignment', type: 'string', options: {list: ['left', 'center', 'right']}}),
  ],
})
