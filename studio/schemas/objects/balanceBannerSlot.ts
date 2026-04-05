import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'balanceBannerSlot',
  title: 'Balance Banner',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'Component Type',
      type: 'string',
      initialValue: 'BALANCE_BANNER',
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
      return {title: 'Balance Banner', subtitle: 'BALANCE_BANNER'}
    },
  },
})
