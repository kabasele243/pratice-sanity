import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'bookmakerOdds',
  title: 'Bookmaker Odds',
  type: 'object',
  fields: [
    defineField({
      name: 'bookmaker',
      title: 'Bookmaker',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'market',
      title: 'Market',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'homeOdds',
      title: 'Home Odds',
      type: 'number',
      validation: (Rule) => Rule.required().min(1.01),
    }),
    defineField({
      name: 'drawOdds',
      title: 'Draw Odds',
      type: 'number',
      validation: (Rule) => Rule.min(1.01),
    }),
    defineField({
      name: 'awayOdds',
      title: 'Away Odds',
      type: 'number',
      validation: (Rule) => Rule.required().min(1.01),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last Updated',
      type: 'datetime',
    }),
  ],
  preview: {
    select: {bookmaker: 'bookmaker', market: 'market', home: 'homeOdds', away: 'awayOdds'},
    prepare({bookmaker, market, home, away}) {
      return {
        title: bookmaker,
        subtitle: `${market}  ·  H: ${home ?? '—'}  A: ${away ?? '—'}`,
      }
    },
  },
})
