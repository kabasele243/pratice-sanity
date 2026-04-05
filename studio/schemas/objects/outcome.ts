import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'outcome',
  title: 'Outcome',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'odds',
      title: 'Odds',
      type: 'number',
      validation: (Rule) => Rule.required().min(1.01),
    }),
    defineField({
      name: 'isWinner',
      title: 'Is Winner',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: {title: 'label', subtitle: 'odds'},
    prepare({title, subtitle}) {
      return {title, subtitle: subtitle ? `Odds: ${subtitle}` : undefined}
    },
  },
})
