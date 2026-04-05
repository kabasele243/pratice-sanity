import {defineField, defineType} from 'sanity'
import {MATCH_STATUS} from '../../lib/constants'

export default defineType({
  name: 'match',
  title: 'Match',
  type: 'document',
  orderings: [
    {
      title: 'Start Time (newest first)',
      name: 'startTimeDesc',
      by: [{field: 'startTime', direction: 'desc'}],
    },
    {
      title: 'Start Time (oldest first)',
      name: 'startTimeAsc',
      by: [{field: 'startTime', direction: 'asc'}],
    },
  ],
  groups: [
    {name: 'details', title: 'Match Details', default: true},
    {name: 'result', title: 'Result'},
    {name: 'markets', title: 'Betting Markets'},
    {name: 'events', title: 'Match Events'},
    {name: 'stats', title: 'Statistics'},
    {name: 'bookmakers', title: 'Bookmaker Odds'},
  ],
  fields: [
    defineField({
      name: 'homeTeam',
      title: 'Home Team',
      type: 'reference',
      to: [{type: 'team'}],
      validation: (Rule) => Rule.required(),
      group: 'details',
    }),
    defineField({
      name: 'awayTeam',
      title: 'Away Team',
      type: 'reference',
      to: [{type: 'team'}],
      validation: (Rule) => Rule.required(),
      group: 'details',
    }),
    defineField({
      name: 'league',
      title: 'League',
      type: 'reference',
      to: [{type: 'league'}],
      validation: (Rule) => Rule.required(),
      group: 'details',
    }),
    defineField({
      name: 'sport',
      title: 'Sport',
      type: 'reference',
      to: [{type: 'sport'}],
      validation: (Rule) => Rule.required(),
      group: 'details',
    }),
    defineField({
      name: 'startTime',
      title: 'Start Time',
      type: 'datetime',
      options: {dateFormat: 'YYYY-MM-DD', timeFormat: 'HH:mm'},
      validation: (Rule) => Rule.required(),
      group: 'details',
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {list: MATCH_STATUS, layout: 'radio'},
      initialValue: 'upcoming',
      validation: (Rule) => Rule.required(),
      group: 'details',
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured Match',
      description: 'Promote this match on the home screen',
      type: 'boolean',
      initialValue: false,
      group: 'details',
    }),
    defineField({
      name: 'homeScore',
      title: 'Home Score',
      type: 'number',
      initialValue: 0,
      validation: (Rule) => Rule.min(0).integer(),
      group: 'result',
    }),
    defineField({
      name: 'awayScore',
      title: 'Away Score',
      type: 'number',
      initialValue: 0,
      validation: (Rule) => Rule.min(0).integer(),
      group: 'result',
    }),
    defineField({
      name: 'markets',
      title: 'Betting Markets',
      type: 'array',
      of: [{type: 'market'}],
      group: 'markets',
    }),
    defineField({
      name: 'events',
      title: 'Match Events',
      type: 'array',
      of: [{type: 'matchEvent'}],
      group: 'events',
    }),
    defineField({
      name: 'statistics',
      title: 'Statistics',
      type: 'array',
      of: [{type: 'matchStatistic'}],
      group: 'stats',
    }),
    defineField({
      name: 'bookmakerOdds',
      title: 'Bookmaker Odds',
      type: 'array',
      of: [{type: 'bookmakerOdds'}],
      group: 'bookmakers',
    }),
  ],
  preview: {
    select: {
      home: 'homeTeam.name',
      away: 'awayTeam.name',
      status: 'status',
      startTime: 'startTime',
    },
    prepare({home, away, status, startTime}) {
      const date = startTime ? new Date(startTime).toLocaleDateString() : ''
      return {
        title: `${home ?? '?'} vs ${away ?? '?'}`,
        subtitle: [status, date].filter(Boolean).join(' · '),
      }
    },
  },
})
