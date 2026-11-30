import {defineArrayMember, defineField, defineType} from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({name: 'siteTitle', title: 'Site title', type: 'string', initialValue: '3KG'}),
    defineField({name: 'brandMark', title: 'Brand mark', type: 'imageWithAlt'}),
    defineField({name: 'headingStyle', title: 'Default heading appearance', type: 'textStyle'}),
    defineField({name: 'bodyStyle', title: 'Default body text appearance', type: 'textStyle'}),
    defineField({name: 'labelStyle', title: 'Default label appearance', type: 'textStyle'}),
    defineField({name: 'navigation', title: 'Navigation', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'menuHeading', title: 'Menu heading', type: 'string', initialValue: 'Explore 3KG'}),
    defineField({name: 'contactLabel', title: 'Contact label', type: 'string', initialValue: '(get in touch)'}),
    defineField({name: 'contactHeading', title: 'Contact heading', type: 'string', initialValue: 'Start a conversation ↗'}),
    defineField({name: 'contactUrl', title: 'Contact URL', type: 'url'}),
    defineField({name: 'footerLinks', title: 'Footer links', type: 'array', of: [defineArrayMember({type: 'link'})]}),
    defineField({name: 'copyright', title: 'Copyright', type: 'string', initialValue: '© 2026 3KG'}),
  ],
  preview: {prepare: () => ({title: 'Site Settings'})},
})
