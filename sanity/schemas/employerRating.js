export default {
  name: 'employerRating',
  title: 'Employer Rating',
  type: 'document',
  description: 'Our score on an employer review site. One document per site, shown on the careers page.',
  fields: [
    {
      name: 'siteName',
      title: 'Site name',
      type: 'string',
      description: 'For example: AmbitionBox',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'profileUrl',
      title: 'Profile URL',
      type: 'url',
      description: 'Link to our page on that site, starting with https://',
      validation: (Rule) => Rule.required().uri({ scheme: ['https'] }),
    },
    {
      name: 'score',
      title: 'Overall score',
      type: 'number',
      description: 'Out of 5, with one decimal. Copy it exactly as the site shows it.',
      validation: (Rule) => Rule.required().min(0).max(5).precision(1),
    },
    {
      name: 'reviewCount',
      title: 'Number of reviews',
      type: 'number',
      description: 'How many reviews or ratings the overall score is based on. Shown on the careers page.',
      validation: (Rule) => Rule.required().integer().min(1),
    },
    {
      name: 'categoryScores',
      title: 'Category scores',
      type: 'array',
      description: 'Optional. The careers page shows only the highest one. If two tie, it shows the label that comes last in the alphabet.',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'Use the wording on the site. For example: Job security',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'score',
              title: 'Score',
              type: 'number',
              description: 'Out of 5, with one decimal.',
              validation: (Rule) => Rule.required().min(0).max(5).precision(1),
            },
          ],
          preview: {
            select: { title: 'label', subtitle: 'score' },
          },
        },
      ],
    },
    {
      name: 'lastChecked',
      title: 'Last checked',
      type: 'date',
      description: 'The day you compared these numbers with the site. The page shows the month and year.',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'order',
      title: 'Display order',
      type: 'number',
      description: 'Lower numbers appear first',
      initialValue: 0,
    },
    {
      name: 'isActive',
      title: 'Show on the careers page',
      type: 'boolean',
      description: 'Turn off to hide this site without deleting it.',
      initialValue: true,
    },
  ],
  orderings: [{ title: 'Display order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'siteName', score: 'score', active: 'isActive' },
    prepare({ title, score, active }) {
      return {
        title: `${active ? '🟢' : '🔴'} ${title}`,
        subtitle: `${score} out of 5`,
      }
    },
  },
}
