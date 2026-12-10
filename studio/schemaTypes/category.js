export default {
  name: 'category',
  type: 'document',
  title: 'Category',
  fields: [
    {name: 'title', type: 'string', title: 'Title', validation: (Rule) => Rule.required()},
    {
      name: 'slug',
      type: 'slug',
      title: 'Slug',
      description: 'Used in the address of the category page, e.g. /category/network-security. Press "Generate".',
      options: {source: 'title', maxLength: 64},
    },
    {name: 'description', type: 'string', title: 'Description'},
  ],
}
