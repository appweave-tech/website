/* Per-document SEO overrides. Every field is optional: the page falls back to the
   post's own title, excerpt and cover image, so authors only touch this when the
   defaults are wrong for search. Lengths are warnings, not errors, because Google
   truncates by pixel width rather than characters. */
import { SeoInput } from '../components/SeoInput'

export default {
  name: 'seo',
  title: 'SEO',
  type: 'object',
  components: { input: SeoInput },
  options: { collapsible: true, collapsed: false },
  fields: [
    {
      name: 'metaTitle',
      title: 'Meta title',
      type: 'string',
      description: 'Shown in search results and browser tabs. Defaults to the post title. Aim for under 60 characters.',
      validation: (Rule) => Rule.max(60).warning('Titles over 60 characters are usually cut off in search results.'),
    },
    {
      name: 'metaDescription',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      description: 'The snippet under the link in search results. Defaults to the excerpt. Aim for 120 to 160 characters.',
      validation: (Rule) => [
        Rule.max(160).warning('Descriptions over 160 characters are usually cut off.'),
        Rule.min(70).warning('Short descriptions are often replaced by Google with text from the page.'),
      ],
    },
    {
      name: 'focusKeyword',
      title: 'Focus keyword',
      type: 'string',
      description: 'The main phrase this post should rank for. Used for the keyword checks below and the keywords meta tag.',
    },
    {
      name: 'keywords',
      title: 'Related keywords',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    },
    {
      name: 'ogImage',
      title: 'Social share image',
      type: 'image',
      description: 'Used when the post is shared on LinkedIn, X and Slack. 1200 × 630. Defaults to the cover image.',
      fields: [{ name: 'alt', title: 'Alt text', type: 'string' }],
    },
    {
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      description: 'Adds noindex and removes the post from the sitemap. The post stays reachable by its link.',
      initialValue: false,
    },
  ],
}
