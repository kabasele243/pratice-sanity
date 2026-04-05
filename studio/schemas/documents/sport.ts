import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'sport',
  title: 'Sport',
  type: 'document',
  orderings: [
    {
      title: 'Name A–Z',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      description: 'Emoji or icon identifier for this sport (e.g. ⚽)',
      type: 'string',
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      description: 'Inactive sports are hidden from the betting interface',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {title: 'name', subtitle: 'icon'},
    prepare({title, subtitle}) {
      return {title, subtitle: subtitle ?? ''}
    },
  },
})
