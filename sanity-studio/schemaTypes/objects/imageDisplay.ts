import {defineField, defineType} from 'sanity'

export const imageDisplay = defineType({
  name: 'imageDisplay',
  title: 'Responsive image size',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({name: 'desktopWidth', title: 'Desktop width (%)', type: 'number', initialValue: 100, validation: (rule) => rule.min(1).max(100)}),
    defineField({name: 'mobileWidth', title: 'Phone width (%)', type: 'number', initialValue: 100, validation: (rule) => rule.min(1).max(100)}),
    defineField({name: 'desktopHeight', title: 'Desktop height (px)', description: 'Leave empty for automatic height.', type: 'number', validation: (rule) => rule.min(1).max(3000)}),
    defineField({name: 'mobileHeight', title: 'Phone height (px)', description: 'Leave empty for automatic height.', type: 'number', validation: (rule) => rule.min(1).max(2000)}),
    defineField({name: 'fit', title: 'Image fit', type: 'string', initialValue: 'cover', options: {list: ['cover', 'contain', 'fill']}}),
    defineField({name: 'alignment', title: 'Alignment', type: 'string', initialValue: 'center', options: {list: ['left', 'center', 'right']}}),
    defineField({name: 'cornerRadius', title: 'Corner radius (px)', type: 'number', validation: (rule) => rule.min(0).max(500)}),
  ],
})
