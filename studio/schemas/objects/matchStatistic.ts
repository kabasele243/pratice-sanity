import {defineField, defineType} from 'sanity'

const STAT_TYPES = [
  {title: 'Possession (%)', value: 'possession'},
  {title: 'Shots on Target', value: 'shots_on_target'},
  {title: 'Total Shots', value: 'total_shots'},
  {title: 'Corners', value: 'corners'},
  {title: 'Fouls', value: 'fouls'},
  {title: 'Offsides', value: 'offsides'},
  {title: 'Saves', value: 'saves'},
  {title: 'Pass Accuracy (%)', value: 'pass_accuracy'},
]

export default defineType({
  name: 'matchStatistic',
  title: 'Match Statistic',
  type: 'object',
  fields: [
    defineField({
      name: 'statType',
      title: 'Stat Type',
      type: 'string',
      options: {list: STAT_TYPES},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'homeValue',
      title: 'Home Value',
      type: 'number',
      validation: (Rule) => Rule.required().min(0),
    }),
    defineField({
      name: 'awayValue',
      title: 'Away Value',
      type: 'number',
      validation: (Rule) => Rule.required().min(0),
    }),
  ],
  preview: {
    select: {statType: 'statType', homeValue: 'homeValue', awayValue: 'awayValue'},
    prepare({statType, homeValue, awayValue}) {
      const label = STAT_TYPES.find((s) => s.value === statType)?.title ?? statType
      return {
        title: label,
        subtitle: `Home: ${homeValue ?? '—'}  ·  Away: ${awayValue ?? '—'}`,
      }
    },
  },
})
