import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchList, testimonialsQuery } from '@/lib/sanity'
import { buildOpenGraph, SITE_URL } from '@/lib/seo'
import { SERVICES, getService } from '@/lib/services'
import { PageTransition } from '../../page-transition'

/* The client quote comes from Sanity; the rest of the page is in lib/services.js. */
export const revalidate = 300
export const dynamicParams = false

export function generateStaticParams() {
  return SERVICES.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return {}
  const { title, description } = service
  const path = `/services/${slug}`
  return {
    title,
    description,
    openGraph: buildOpenGraph({ title, description, path }),
    twitter: { card: 'summary_large_image', title, description },
    alternates: { canonical: `${SITE_URL}${path}` },
  }
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function Quote({ testimonial }) {
  if (!testimonial) return null
  return (
    <figure className="service-quote">
      <blockquote>{testimonial.quote}</blockquote>
      <figcaption>
        {[testimonial.authorName, testimonial.authorRole, testimonial.clientName].filter(Boolean).join(', ')}
      </figcaption>
    </figure>
  )
}

function ItemTitle({ title, href }) {
  if (!href) return title
  if (href.startsWith('/')) return <Link href={href}>{title}</Link>
  return <a href={href} target="_blank" rel="noopener noreferrer">{title}</a>
}

function Block({ block, testimonial }) {
  return (
    <section className="service-block">
      <h2 className="service-heading">{block.heading}</h2>
      <div className="service-body">
        {block.intro && <p className="service-intro">{block.intro}</p>}

        {block.items && (
          <div className="service-grid">
            {block.items.map(({ title, body, href }) => (
              <div key={title} className="service-item">
                <h3><ItemTitle title={title} href={href} /></h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        )}

        {block.groups && (
          <div className="service-grid">
            {block.groups.map(({ title, items }) => (
              <div key={title} className="service-item">
                <h3>{title}</h3>
                <ul>
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {block.steps && (
          <ol className="service-steps">
            {block.steps.map(({ title, body }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        )}

        <Quote testimonial={testimonial} />
      </div>
    </section>
  )
}

export default async function ServicePage({ params }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  const { items: testimonials } = await fetchList(testimonialsQuery)
  const url = `${SITE_URL}/services/${slug}`
  const others = SERVICES.filter((other) => other.slug !== slug)

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    serviceType: service.serviceType,
    description: service.description,
    url,
    provider: { '@id': `${SITE_URL}/#organization` },
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: service.name, item: url },
    ],
  }

  return (
    <PageTransition>
      <main id="main" className="section page-offset">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema).replace(/</g, '\\u003c') }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') }} />
        <div className="section-container">
          <header className="section-header">
            <h1 className="section-title">
              {service.heading[0]}<span className="mark">{service.heading[1]}</span>
            </h1>
            <p className="section-lede service-lede">{service.lede}</p>
            <div className="hero-actions">
              <Link href="/contact" className="btn btn-accent">
                Start a project
                <ArrowRight />
              </Link>
            </div>
          </header>

          {service.blocks.map((block) => (
            <Block
              key={block.heading}
              block={block}
              testimonial={block.quoteId && testimonials.find((t) => t._id === block.quoteId)}
            />
          ))}

          <section className="service-block">
            <h2 className="service-heading">Common questions</h2>
            <div className="service-body service-faqs">
              {service.faqs.map(({ q, a }) => (
                <div key={q}>
                  <h3>{q}</h3>
                  <p>{a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="service-block">
            <h2 className="service-heading">{service.cta.heading}</h2>
            <div className="service-body">
              <p className="service-intro">{service.cta.body}</p>
              <div className="hero-actions">
                <Link href="/contact" className="btn btn-accent">
                  Start a project
                  <ArrowRight />
                </Link>
              </div>
              <nav className="service-others" aria-label="Other services">
                {others.map((other) => (
                  <Link key={other.slug} href={`/services/${other.slug}`} className="link-inline">
                    {other.name}
                    <ArrowRight />
                  </Link>
                ))}
              </nav>
            </div>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
