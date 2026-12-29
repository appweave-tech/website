import { fetchList, postSlugsQuery, productSlugsQuery, careersQuery, careerSlugsQuery } from '@/lib/sanity'

/* Content comes from Sanity. Without this the page is frozen at build time and a
   publish in the Studio never reaches visitors until the next deploy. Regenerate
   in the background at most every five minutes. */
export const revalidate = 300

const baseUrl = 'https://appweave.tech'

/* Static routes carry a fixed date rather than new Date(). Stamping every URL
   with the build time told Google all eight pages changed on every deploy, which
   is false and teaches it to ignore lastmod entirely. Bump these by hand when a
   page's content actually changes. */
const STATIC_LAST_MODIFIED = '2026-08-07'

export default async function sitemap() {
  /* The blog and careers routes are CMS-backed and currently empty by design (pre-launch).
     An empty listing is thin content, so it stays out of the sitemap until it has
     something to show, and the matching page noindexes itself on the same
     condition. Both reverse automatically once documents are published — there is
     no flag to remember to flip.

     A Sanity outage must not rewrite the sitemap: the read throws, so Next.js keeps
     the last good copy. With no project ID the route is INCLUDED, because dropping a
     URL that really does have content would be a self-inflicted deindexation. */
  const [posts, products, careers, careerSlugs] = await Promise.all([
    fetchList(postSlugsQuery),
    fetchList(productSlugsQuery),
    fetchList(careersQuery),
    fetchList(careerSlugsQuery),
  ])

  const hasContent = ({ items, failed }) => failed || items.length > 0

  const staticRoutes = [
    { url: baseUrl, lastModified: '2026-12-22', changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/about`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
  ]

  if (hasContent(posts)) {
    staticRoutes.push({ url: `${baseUrl}/blog`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.8 })
  }
  if (hasContent(careers)) {
    staticRoutes.push({ url: `${baseUrl}/careers`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.6 })
  }

  /* Cross-posts canonicalise to the author's blog and noindexed posts ask not to
     be indexed; listing either here would contradict the page's own tags. */
  const blogRoutes = posts.items
    .filter((post) => post.slug && !post.canonicalUrl && !post.noIndex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post._updatedAt || post.publishedAt || STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    }))

  const productRoutes = products.items
    .filter((product) => product.slug)
    .map((product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: product._updatedAt || STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    }))

  const careerRoutes = careerSlugs.items
    .filter((career) => career.slug)
    .map((career) => ({
      url: `${baseUrl}/careers/${career.slug}`,
      lastModified: career._updatedAt || STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

  return [...staticRoutes, ...blogRoutes, ...productRoutes, ...careerRoutes]
}
