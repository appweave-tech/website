const SITE_URL = 'https://appweave.tech'
const SITE_NAME = 'AppWeave Labs'

/* Next replaces the `openGraph` object wholesale rather than deep-merging it, so
   any page that declares its own openGraph loses the image contributed by
   app/opengraph-image.js at the root. Every page therefore has to restate it.
   This helper exists so that restating it is not seven chances to forget.

   Pass `image` to override with a per-page asset (blog posts, products). */
export function buildOpenGraph({ title, description, path = '/', type = 'website', image }) {
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    siteName: SITE_NAME,
    type,
    images: image
      ? [image]
      : [{ url: '/opengraph-image', width: 1200, height: 630, alt: SITE_NAME }],
  }
}

export { SITE_URL, SITE_NAME }

const DESCRIPTION_MIN = 70
const DESCRIPTION_MAX = 160

/* A meta description from CMS copy that was written for the page, not for search
   results. Takes the first candidate long enough to be useful (a product tagline
   often is not), then keeps the whole sentences that fit so the snippet does not
   break off mid-phrase. undefined when there is no copy at all: an empty tag is
   read as a deliberate blank. */
export function metaDescription(...candidates) {
  const texts = candidates.map((text) => text?.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const text = texts.find((t) => t.length >= DESCRIPTION_MIN) || texts[0]
  if (!text || text.length <= DESCRIPTION_MAX) return text

  let kept = ''
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const next = kept ? `${kept} ${sentence}` : sentence
    if (next.length > DESCRIPTION_MAX) break
    kept = next
  }
  if (kept.length >= DESCRIPTION_MIN) return kept
  return `${text.slice(0, DESCRIPTION_MAX - 1).replace(/[\s,;:.]+\S*$/, '')}…`
}

/* The canonical URL for a blog post. A post cross-posted from an author's own
   blog points search engines at that original, so the author keeps the ranking
   and this copy is not counted as duplicate content. Anything that is not a
   well-formed http(s) URL falls back to the post's own address rather than
   emitting a broken canonical, which Google would ignore anyway. */
export function postCanonical(post, slug) {
  const own = `${SITE_URL}/blog/${slug}`
  const external = post?.canonicalUrl
  if (!external) return { url: own, isExternal: false }
  try {
    const parsed = new URL(external)
    if (!['http:', 'https:'].includes(parsed.protocol)) return { url: own, isExternal: false }
    return { url: parsed.toString(), isExternal: true }
  } catch {
    return { url: own, isExternal: false }
  }
}

/* "jane.dev" from "https://www.jane.dev/posts/x", for the "Originally published
   on" line when the editor did not name the site. */
export function hostLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
