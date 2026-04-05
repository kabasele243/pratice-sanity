import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'componentStyles',
  title: 'Component Styles',
  type: 'object',
  fields: [
    defineField({
      name: 'backgroundColor',
      title: 'Background Color',
      type: 'string',
      description: 'CSS hex color (e.g. #161B22)',
    }),
    defineField({
      name: 'borderRadius',
      title: 'Border Radius',
      type: 'number',
    }),
    defineField({
      name: 'padding',
      title: 'Padding',
      type: 'number',
    }),
    defineField({
      name: 'marginBottom',
      title: 'Margin Bottom',
      type: 'number',
    }),
  ],
})
