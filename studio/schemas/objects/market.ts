import {defineField, defineType} from 'sanity'
import {MARKET_TYPES} from '../../lib/constants'

export default defineType({
  name: 'market',
  title: 'Betting Market',
  type: 'object',
  fields: [
    defineField({
      name: 'marketType',
      title: 'Market Type',
      type: 'string',
      options: {list: MARKET_TYPES},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'isOpen',
      title: 'Open for Betting',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'outcomes',
      title: 'Outcomes',
      type: 'array',
      of: [{type: 'outcome'}],
      validation: (Rule) => Rule.required().min(2),
    }),
  ],
  preview: {
    select: {title: 'marketType', outcomes: 'outcomes'},
    prepare({title, outcomes}) {
      const count = Array.isArray(outcomes) ? outcomes.length : 0
      return {title, subtitle: `${count} outcome${count !== 1 ? 's' : ''}`}
    },
  },
})
