import { fetchList, homeUpdatedQuery, postSlugsQuery, productSlugsQuery, careersQuery, careerSlugsQuery } from '@/lib/sanity'
import { SERVICES } from '@/lib/services'

/* Content comes from Sanity. Without this the page is frozen at build time and a
   publish in the Studio never reaches visitors until the next deploy. Regenerate
   in the background at most every five minutes. */
export const revalidate = 300

const baseUrl = 'https://appweave.tech'

/* The day each page's own content last changed in code. Never new Date(): stamping
   every URL with the build time told Google all pages changed on every deploy,
   which teaches it to ignore lastmod. Bump the date by hand when a page's text
   changes. Pages that also show CMS content use the newer of the two dates. */
const PAGE_UPDATED = {
  home: '2026-12-29',
  about: '2026-12-23',
  contact: '2026-12-29',
  privacy: '2026-12-29',
  terms: '2026-12-23',
  blog: '2026-08-07',
  careers: '2026-12-29',
  services: '2026-12-29',
}

/* Both formats are ISO 8601, so they sort as text. */
function latest(date, items) {
  return items.map((item) => item._updatedAt).filter(Boolean).concat(date).sort().at(-1)
}

export default async function sitemap() {
  /* The blog and careers routes are CMS-backed and currently empty by design (pre-launch).
     An empty listing is thin content, so it stays out of the sitemap until it has
     something to show, and the matching page noindexes itself on the same
     condition. Both reverse automatically once documents are published — there is
     no flag to remember to flip.

     A Sanity outage must not rewrite the sitemap: the read throws, so Next.js keeps
     the last good copy. With no project ID the route is INCLUDED, because dropping a
     URL that really does have content would be a self-inflicted deindexation. */
  const [posts, products, careers, careerSlugs, homeUpdated] = await Promise.all([
    fetchList(postSlugsQuery),
    fetchList(productSlugsQuery),
    fetchList(careersQuery),
    fetchList(careerSlugsQuery),
    fetchList(homeUpdatedQuery),
  ])

  const hasContent = ({ items, failed }) => failed || items.length > 0

  const staticRoutes = [
    { url: baseUrl, lastModified: latest(PAGE_UPDATED.home, homeUpdated.items), changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/about`, lastModified: PAGE_UPDATED.about, changeFrequency: 'yearly', priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: PAGE_UPDATED.contact, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: PAGE_UPDATED.privacy, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: PAGE_UPDATED.terms, changeFrequency: 'yearly', priority: 0.3 },
  ]

  if (hasContent(posts)) {
    staticRoutes.push({ url: `${baseUrl}/blog`, lastModified: latest(PAGE_UPDATED.blog, posts.items), changeFrequency: 'weekly', priority: 0.8 })
  }
  if (hasContent(careers)) {
    staticRoutes.push({ url: `${baseUrl}/careers`, lastModified: latest(PAGE_UPDATED.careers, careerSlugs.items), changeFrequency: 'monthly', priority: 0.6 })
  }

  /* Cross-posts canonicalise to the author's blog and noindexed posts ask not to
     be indexed; listing either here would contradict the page's own tags. */
  const blogRoutes = posts.items
    .filter((post) => post.slug && !post.canonicalUrl && !post.noIndex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post._updatedAt || post.publishedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
    }))

  const serviceRoutes = SERVICES.map(({ slug }) => ({
    url: `${baseUrl}/services/${slug}`,
    lastModified: PAGE_UPDATED.services,
    changeFrequency: 'monthly',
    priority: 0.9,
  }))

  const productRoutes = products.items
    .filter((product) => product.slug)
    .map((product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: product._updatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
    }))

  const careerRoutes = careerSlugs.items
    .filter((career) => career.slug)
    .map((career) => ({
      url: `${baseUrl}/careers/${career.slug}`,
      lastModified: career._updatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes, ...productRoutes, ...careerRoutes]
}
