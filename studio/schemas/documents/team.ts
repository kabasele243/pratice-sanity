import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'team',
  title: 'Team',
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
      name: 'shortName',
      title: 'Short Name',
      description: 'Abbreviation shown in tight layouts (max 3 characters, uppercase)',
      type: 'string',
      validation: (Rule) =>
        Rule.max(3).custom((val) => {
          if (!val) return true
          return val === val.toUpperCase() || 'Must be uppercase'
        }),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sport',
      title: 'Sport',
      type: 'reference',
      to: [{type: 'sport'}],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'league',
      title: 'League',
      type: 'reference',
      to: [{type: 'league'}],
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      options: {hotspot: true},
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {title: 'name', subtitle: 'shortName', media: 'logo'},
    prepare({title, subtitle, media}) {
      return {title, subtitle: subtitle ? `(${subtitle})` : undefined, media}
    },
  },
})
