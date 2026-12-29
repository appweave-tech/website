import { cache } from 'react'
import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!projectId && typeof window === 'undefined') {
  console.warn(
    '[sanity] NEXT_PUBLIC_SANITY_PROJECT_ID is not set. CMS-backed pages will render empty states.'
  )
}

export const client = createClient({
  projectId: projectId || 'missing-project-id',
  dataset,
  apiVersion: '2024-01-01',
  useCdn: true,
})

/* Call this in every catch around a Sanity read that a page depends on.
   Pages are refreshed in the background, and Next.js saves whatever the refresh
   returns over the last good copy. Returning an empty value on an outage therefore
   published a page with missing sections, or a 404 for a page that exists. A thrown
   error makes Next.js keep the last good copy and try again shortly. During a
   build it fails the deploy, which leaves the current site up.
   Without a project ID there is nothing to read, so empty states still render. */
export function throwIfConfigured(error) {
  if (projectId) throw error
}

/* Server-only write client. Never import this into a Client Component: the token
   must not reach the browser, which is why it has no NEXT_PUBLIC_ prefix. Returns
   null when unconfigured so the route can answer honestly instead of throwing. */
export function getWriteClient() {
  const token = process.env.SANITY_STUDIO_TOKEN
  if (!projectId || !token) return null
  return createClient({
    projectId,
    dataset,
    apiVersion: '2024-01-01',
    token,
    useCdn: false,
  })
}

/* Every CMS-backed route now fetches its list twice per request: once in
   generateMetadata (to decide whether the page is empty and must be noindexed)
   and once in the component. React's cache() collapses those into a single
   Sanity request for the duration of the render.

   `failed` is only ever true when no project ID is set, because an outage throws
   (see throwIfConfigured). It keeps "could not read" apart from a genuinely empty
   list, which is noindexed on purpose. */
export const fetchList = cache(async (query, params = {}) => {
  try {
    const items = await client.fetch(query, params)
    return { items: items || [], failed: false }
  } catch (error) {
    console.error('[sanity] query failed:', error?.message || error)
    throwIfConfigured(error)
    return { items: [], failed: true }
  }
})

const builder = createImageUrlBuilder(client)

export function urlFor(source) {
  return builder.image(source)
}

// GROQ Queries
/* Only posts with a slug and a publish date that has arrived. A post scheduled for
   next week is published in Sanity (so it can be previewed) but must not show up
   in the listing, the sitemap or the feed before its date. */
const LIVE_POST = `_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()`

export const postsQuery = `*[${LIVE_POST}] | order(publishedAt desc) {
  _id,
  title,
  slug,
  publishedAt,
  excerpt,
  mainImage,
  canonicalUrl,
  "author": author->name,
  "categories": categories[]->title
}`

export const postQuery = `*[${LIVE_POST} && slug.current == $slug][0] {
  _id,
  _updatedAt,
  title,
  slug,
  publishedAt,
  excerpt,
  body,
  mainImage,
  seo,
  canonicalUrl,
  originalPublisher,
  "author": author->{name, role, image, bio, personalBlogUrl, social},
  "categories": categories[]->title
}`

/* Feed entries carry the canonical URL so readers of a cross-posted article land
   on the author's original, matching what search engines are told. */
export const feedPostsQuery = `*[${LIVE_POST} && seo.noIndex != true] | order(publishedAt desc)[0...50] {
  title,
  "slug": slug.current,
  publishedAt,
  _updatedAt,
  excerpt,
  canonicalUrl,
  "author": author->name,
  "categories": categories[]->title
}`

/* _updatedAt and publishedAt feed real <lastmod> values in the sitemap; the extra
   fields are ignored by generateStaticParams, which only reads slug. The sitemap
   uses canonicalUrl and noIndex to leave out pages that tell Google to index a
   different URL, or nothing at all: listing them would contradict their own tags. */
export const postSlugsQuery = `*[${LIVE_POST}] { "slug": slug.current, _updatedAt, publishedAt, canonicalUrl, "noIndex": seo.noIndex == true }`

// Client queries
export const clientsQuery = `*[_type == "client" && featured == true] | order(order asc) {
  _id,
  name,
  logo,
  description,
  industry,
  websiteUrl,
  stockTicker
}`

// Career queries
export const testimonialsQuery = `*[_type == "testimonial"] | order(order asc) {
  _id,
  quote,
  authorName,
  authorRole,
  authorPhoto,
  "clientName": client->name,
  "clientLogo": client->logo
}`

export const careersQuery = `*[_type == "career" && isActive == true] | order(order asc) {
  _id,
  title,
  slug,
  type,
  location,
  department,
  shortDescription,
  applyEmail
}`

export const employerRatingsQuery = `*[_type == "employerRating" && isActive == true] | order(order asc) {
  _id,
  siteName,
  profileUrl,
  score,
  reviewCount,
  "topCategory": categoryScores | order(score desc, label desc)[0] { label, score },
  lastChecked
}`

/* One open role, for its job description page. Closed roles (isActive false)
   return null so their old URLs 404 instead of advertising a filled position. */
export const careerQuery = `*[_type == "career" && isActive == true && slug.current == $slug][0] {
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  type,
  location,
  department,
  shortDescription,
  responsibilities,
  requirements,
  niceToHave,
  benefits,
  salaryRange,
  applyEmail,
  applyUrl,
  publishedAt
}`

export const careerSlugsQuery = `*[_type == "career" && isActive == true && defined(slug.current)] {
  "slug": slug.current,
  _updatedAt
}`

// Product queries
export const productsQuery = `*[_type == "product" && featured == true] | order(order asc) {
  _id,
  name,
  slug,
  tagline,
  description,
  icon,
  heroImage,
  status,
  category,
  platforms
}`

export const productQuery = `*[_type == "product" && slug.current == $slug][0] {
  _id,
  name,
  slug,
  tagline,
  description,
  icon,
  heroImage,
  "heroDims": heroImage.asset->metadata.dimensions{width, height},
  status,
  category,
  platforms,
  features,
  techStack,
  links,
  screenshots,
  useCases
}`

/* Must apply the same `featured == true` filter as productsQuery. Without it the
   sitemap and generateStaticParams built an indexable detail page for every
   product, including ones the home page never links to — orphan pages
   with no internal crawl path, submitted to Google as though they mattered. A
   listing filter and an indexation filter must not disagree by accident. */
export const productSlugsQuery = `*[_type == "product" && featured == true] { "slug": slug.current, _updatedAt }`

/* When anything shown on the homepage last changed, for its sitemap date. */
export const homeUpdatedQuery = `*[_type in ["client", "product", "service", "testimonial"]] | order(_updatedAt desc)[0...1] { _updatedAt }`

// Service queries
export const servicesQuery = `*[_type == "service" && featured == true] | order(order asc) {
  _id,
  title,
  description,
  icon,
  iconEmoji,
  color,
  order,
  slug
}`

/* Display names for product.category. Sanity stores the value ('saas'); pages
   show the title. Keep in step with the options list in sanity/schemas/product.js. */
const PRODUCT_CATEGORY_LABELS = {
  saas: 'SaaS',
  api: 'API',
  mobile: 'Mobile App',
  extension: 'Browser Extension',
  opensource: 'Open Source',
}

export function productCategoryLabel(value) {
  return PRODUCT_CATEGORY_LABELS[value] || value
}
