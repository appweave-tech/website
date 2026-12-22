import Link from 'next/link'
import { fetchList, productsQuery } from '@/lib/sanity'
import { buildOpenGraph } from '@/lib/seo'
import { PageTransition } from '../page-transition'
import { ProductCard } from '../product-card'

/* Content comes from Sanity. Without this the page is frozen at build time and a
   publish in the Studio never reaches visitors until the next deploy. Regenerate
   in the background at most every five minutes. */
export const revalidate = 300

// Distinguishes an outage from an empty list: the empty state makes a factual
// claim ('nothing published') that would be false if the CMS is unreachable.
// cache() means generateMetadata and the component share one Sanity request.
async function getProducts() {
  return fetchList(productsQuery)
}

const TITLE = 'Products'
const DESCRIPTION =
  'SaaS products built by AppWeave Labs - from blockchain certificates to invoice parsing and e-commerce scraping.'

// noindex while no products are published — see the note in app/blog/page.js.
export async function generateMetadata() {
  const { items, failed } = await getProducts()
  const isEmpty = !failed && items.length === 0

  return {
    title: TITLE,
    description: DESCRIPTION,
    openGraph: buildOpenGraph({ title: TITLE, description: DESCRIPTION, path: '/products' }),
    ...(isEmpty && { robots: { index: false, follow: true } }),
  }
}

export default async function ProductsPage() {
  const { items: products, failed } = await getProducts()

  return (
    <PageTransition>
  <main id="main" className="section page-offset">
        <div className="section-container">
          <header className="section-header">
            <h1 className="section-title">
              Things we built for <span className="mark">ourselves</span>
            </h1>
            <p className="section-lede">
              We don't only build for clients. These are the products we run, maintain, and
              depend on ourselves.
            </p>
          </header>

          {failed ? (
            <div className="empty-state empty-state--error" role="alert">
              <h2>We couldn&apos;t load our products</h2>
              <p>
                Something went wrong on our side, so this list may be incomplete. Try again in
                a moment, or get in touch and we&apos;ll walk you through what we run.
              </p>
              <Link href="/contact" className="btn btn-secondary">
                Start a project
              </Link>
            </div>
          ) : products.length > 0 ? (
            <div className="product-grid">
              {products.map((product, index) => (
                // The first card is above the fold and is this page's LCP element.
                // next/image lazy-loads by default, which defers its discovery.
                <ProductCard key={product._id} product={product} priority={index === 0} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>Nothing published here yet</h2>
              <p>
                Our own products are still behind the curtain. Tell us what you need built and
                we'll start there instead.
              </p>
              <Link href="/contact" className="btn btn-secondary">
                Start a project
              </Link>
            </div>
          )}
        </div>
      </main>
    </PageTransition>
  )
}
