import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'sportFilterSlot',
  title: 'Sport Filter',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'Component Type',
      type: 'string',
      initialValue: 'SPORT_FILTER',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'styles',
      title: 'Styles',
      type: 'componentStyles',
    }),
  ],
  preview: {
    prepare() {
      return {title: 'Sport Filter', subtitle: 'SPORT_FILTER'}
    },
  },
})
