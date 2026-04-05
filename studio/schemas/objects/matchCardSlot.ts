import {defineField, defineType} from 'sanity'

const FILTER_OPTIONS = [
  {title: 'Live', value: 'live'},
  {title: 'Featured', value: 'featured'},
  {title: 'Upcoming', value: 'upcoming'},
  {title: 'All', value: 'all'},
]

export default defineType({
  name: 'matchCardSlot',
  title: 'Match Card List',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'Component Type',
      type: 'string',
      initialValue: 'MATCH_CARD',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'dataSource',
      title: 'Data Source',
      type: 'object',
      fields: [
        defineField({
          name: 'filter',
          title: 'Match Filter',
          type: 'string',
          options: {list: FILTER_OPTIONS, layout: 'radio'},
          initialValue: 'all',
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'actions',
      title: 'Actions',
      type: 'object',
      fields: [
        defineField({
          name: 'onPressBehavior',
          title: 'On Press',
          type: 'string',
          options: {
            list: [
              {title: 'Navigate to Match Detail', value: 'navigate_to_match'},
              {title: 'None', value: 'none'},
            ],
            layout: 'radio',
          },
          initialValue: 'navigate_to_match',
        }),
      ],
    }),
    defineField({
      name: 'styles',
      title: 'Styles',
      type: 'componentStyles',
    }),
  ],
  preview: {
    select: {filter: 'dataSource.filter'},
    prepare({filter}) {
      const label = FILTER_OPTIONS.find((o) => o.value === filter)?.title ?? filter ?? 'All'
      return {title: `Match Cards — ${label}`, subtitle: 'MATCH_CARD'}
    },
  },
})
