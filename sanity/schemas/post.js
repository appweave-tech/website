export default {
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
    { name: 'canonical', title: 'Cross-posting' },
  ],
  fields: [
    {
      name: 'title',
      group: 'content',
      title: 'Title',
      type: 'string',
      validation: Rule => Rule.required(),
    },
    {
      name: 'slug',
      group: 'content',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: Rule => Rule.required(),
    },
    {
      name: 'author',
      group: 'content',
      title: 'Author',
      type: 'reference',
      to: [{ type: 'author' }],
    },
    {
      name: 'mainImage',
      group: 'content',
      title: 'Main Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'Describes the image for screen readers and image search.',
        },
      ],
    },
    {
      name: 'categories',
      group: 'content',
      title: 'Categories',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'category' }] }],
    },
    {
      name: 'publishedAt',
      group: 'content',
      title: 'Published At',
      type: 'datetime',
      description: 'The post goes live on the site at this time. Set a future date to schedule it.',
      initialValue: () => new Date().toISOString(),
      validation: Rule => Rule.required(),
    },
    {
      name: 'excerpt',
      group: 'content',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
    },
    {
      name: 'body',
      group: 'content',
      title: 'Body',
      type: 'array',
      of: [
        {
          type: 'block',
        },
        {
          type: 'image',
          options: {
            hotspot: true,
          },
          fields: [{ name: 'alt', title: 'Alt text', type: 'string' }],
        },
        {
          type: 'code',
        },
      ],
    },
    {
      name: 'seo',
      title: 'SEO',
      type: 'seo',
      group: 'seo',
    },
    {
      name: 'canonicalUrl',
      title: 'Original URL (canonical)',
      type: 'url',
      group: 'canonical',
      description:
        'Fill this in when the post was first published somewhere else, such as the author\'s personal blog. ' +
        'Search engines are told that URL is the original, so the author\'s blog keeps the ranking and ' +
        'this copy is not treated as duplicate content. Leave empty when AppWeave is the original.',
      validation: (Rule) =>
        Rule.uri({ scheme: ['https', 'http'] }).custom((value) => {
          if (!value) return true
          try {
            const host = new URL(value).hostname.replace(/^www\./, '')
            if (host === 'appweave.tech') {
              return 'Leave this empty for posts that live on appweave.tech; the page already canonicalises to itself.'
            }
          } catch {
            return true
          }
          return true
        }),
    },
    {
      name: 'originalPublisher',
      title: 'Originally published on',
      type: 'string',
      group: 'canonical',
      description: 'Shown as "Originally published on …" above the post. Defaults to the site name from the URL.',
      hidden: ({ document }) => !document?.canonicalUrl,
    },
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
      canonicalUrl: 'canonicalUrl',
    },
    prepare({ title, author, media, canonicalUrl }) {
      const parts = []
      if (author) parts.push(`by ${author}`)
      if (canonicalUrl) parts.push('cross-posted')
      return { title, media, subtitle: parts.join(' · ') }
    },
  },
}
