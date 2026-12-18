export default {
  name: 'author',
  title: 'Author',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: Rule => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
    },
    {
      name: 'role',
      title: 'Role',
      type: 'string',
      description: 'e.g. Senior Engineer, AppWeave Labs',
    },
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'bio',
      title: 'Bio',
      type: 'text',
    },
    {
      name: 'personalBlogUrl',
      title: 'Personal blog',
      type: 'url',
      description:
        'The author\'s own blog (e.g. https://jane.dev). Linked from every post they write and listed as their profile in structured data.',
      validation: (Rule) => Rule.uri({ scheme: ['https', 'http'] }),
    },
    {
      name: 'social',
      title: 'Profiles',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: [
        { name: 'x', title: 'X', type: 'url' },
        { name: 'linkedin', title: 'LinkedIn', type: 'url' },
        { name: 'github', title: 'GitHub', type: 'url' },
      ],
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'role',
      media: 'image',
    },
  },
}
