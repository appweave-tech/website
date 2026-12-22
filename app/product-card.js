import Link from 'next/link'
import Image from 'next/image'
import { ViewTransition } from 'react'
import { productCategoryLabel, urlFor } from '@/lib/sanity'

const statusMeta = {
  'live': { modifier: 'badge--live', label: 'Live' },
  'beta': { modifier: 'badge--beta', label: 'Beta' },
  'coming-soon': { modifier: 'badge--soon', label: 'Coming soon' },
  'deprecated': { modifier: 'badge--idle', label: 'Deprecated' },
}

const platformLabels = {
  'web': 'Web',
  'ios': 'iOS',
  'android': 'Android',
  'telegram': 'Telegram',
  'whatsapp': 'WhatsApp',
  'api': 'API',
  'chrome': 'Chrome',
  'desktop': 'Desktop',
}

/* Shared by /products and the home page's products section. `heading` keeps the
   document outline right in both: h2 under the /products h1, h3 under the home
   section's h2. */
export function ProductCard({ product, heading: Heading = 'h2', priority = false }) {
  const status = statusMeta[product.status] || statusMeta['live']

  return (
    <Link
      href={`/products/${product.slug?.current}`}
      className="product-card"
      transitionTypes={['nav-forward']}
    >
      <div className="product-media">
        {product.heroImage ? (
          /* Pairs with the detail page hero of the same name, so the
             card image grows into it instead of the pages swapping. */
          <ViewTransition name={`product-hero-${product.slug?.current}`} share="morph" default="none">
            <Image
              src={urlFor(product.heroImage).width(800).height(450).url()}
              alt={`${product.name} interface`}
              width={800}
              height={450}
              className="product-media-img"
              priority={priority}
            />
          </ViewTransition>
        ) : product.icon ? (
          <Image
            src={urlFor(product.icon).width(128).height(128).url()}
            alt=""
            width={64}
            height={64}
            className="product-media-icon"
          />
        ) : (
          <span className="product-media-mark" aria-hidden="true">
            {product.name?.charAt(0) || 'P'}
          </span>
        )}
      </div>

      <div className="product-body">
        <div className="product-tags">
          <span className={`badge ${status.modifier}`}>
            <span className="badge-dot" aria-hidden="true" />
            {status.label}
          </span>
          {product.category && (
            <span className="badge">{productCategoryLabel(product.category)}</span>
          )}
        </div>

        <Heading className="product-name">{product.name}</Heading>
        {product.tagline && <p className="card-body">{product.tagline}</p>}

        {product.platforms?.length > 0 && (
          <p className="product-platforms mono">
            {product.platforms
              .map((p) => platformLabels[p] || p)
              .join(', ')}
          </p>
        )}

        {product.pricing?.model && (
          <p className="product-pricing mono">
            {product.pricing.model}
            {product.pricing.startingPrice && ` · ${product.pricing.startingPrice}`}
          </p>
        )}
      </div>
    </Link>
  )
}
