import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'sectionHeaderSlot',
  title: 'Section Header',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'Component Type',
      type: 'string',
      initialValue: 'SECTION_HEADER',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'styles',
      title: 'Styles',
      type: 'componentStyles',
    }),
  ],
  preview: {
    select: {title: 'title'},
    prepare({title}) {
      return {title: title ?? 'Section Header', subtitle: 'SECTION_HEADER'}
    },
  },
})
