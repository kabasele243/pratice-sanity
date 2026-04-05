import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'screen',
  title: 'Screen',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Human-readable name (e.g. "Home Screen")',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'route',
      title: 'Route',
      type: 'slug',
      description: 'The route key the mobile app requests (e.g. "home"). Must be unique.',
      options: {source: 'title', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'components',
      title: 'Components',
      description: 'Ordered list of UI components for this screen. Drag to reorder.',
      type: 'array',
      of: [
        {type: 'balanceBannerSlot'},
        {type: 'sectionHeaderSlot'},
        {type: 'matchCardSlot'},
        {type: 'sportFilterSlot'},
      ],
    }),
  ],
  preview: {
    select: {title: 'title', route: 'route.current'},
    prepare({title, route}) {
      return {
        title: title ?? 'Untitled Screen',
        subtitle: route ? `/${route}` : 'No route set',
      }
    },
  },
})
