import { fetchList, feedPostsQuery } from '@/lib/sanity'
import { SITE_URL, SITE_NAME, postCanonical } from '@/lib/seo'

/* Same refresh window as the blog pages, so a publish reaches feed readers and
   aggregators within five minutes without hitting Sanity on every poll. */
export const revalidate = 300

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const { items } = await fetchList(feedPostsQuery)

  const entries = items
    .filter((post) => post.slug)
    .map((post) => {
      /* <link> follows the canonical, so a cross-posted article sends feed
         readers to the author's original; <guid> stays our own stable URL. */
      const own = `${SITE_URL}/blog/${post.slug}`
      const link = postCanonical(post, post.slug).url
      const categories = (post.categories || [])
        .filter(Boolean)
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join('\n')
      return [
        '    <item>',
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(own)}</guid>`,
        post.publishedAt && `      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>`,
        post.author && `      <dc:creator>${escapeXml(post.author)}</dc:creator>`,
        post.excerpt && `      <description>${escapeXml(post.excerpt)}</description>`,
        categories,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  const lastBuild = items[0]?._updatedAt || items[0]?.publishedAt
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(`${SITE_NAME} Blog`)}</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>Insights on full-stack development, data engineering, AI, and building great products.</description>
    <language>en</language>
${lastBuild ? `    <lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>\n` : ''}${entries}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
