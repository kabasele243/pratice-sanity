import {defineField, defineType} from 'sanity'

const EVENT_TYPES = [
  {title: 'Goal', value: 'goal'},
  {title: 'Own Goal', value: 'own_goal'},
  {title: 'Yellow Card', value: 'yellow_card'},
  {title: 'Red Card', value: 'red_card'},
  {title: 'Substitution', value: 'substitution'},
  {title: 'Penalty Scored', value: 'penalty_scored'},
  {title: 'Penalty Missed', value: 'penalty_missed'},
  {title: 'VAR Decision', value: 'var'},
]

export default defineType({
  name: 'matchEvent',
  title: 'Match Event',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'Event Type',
      type: 'string',
      options: {list: EVENT_TYPES},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'minute',
      title: 'Minute',
      type: 'number',
      validation: (Rule) => Rule.required().min(1).max(120).integer(),
    }),
    defineField({
      name: 'team',
      title: 'Team',
      type: 'string',
      options: {
        list: [
          {title: 'Home', value: 'home'},
          {title: 'Away', value: 'away'},
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'playerName',
      title: 'Player Name',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'string',
    }),
  ],
  preview: {
    select: {type: 'type', minute: 'minute', team: 'team', player: 'playerName'},
    prepare({type, minute, team, player}) {
      const label = EVENT_TYPES.find((e) => e.value === type)?.title ?? type
      return {
        title: `${minute}' — ${label}`,
        subtitle: [team, player].filter(Boolean).join(' · '),
      }
    },
  },
})
