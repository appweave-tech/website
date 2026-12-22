import Link from 'next/link'
import { PageTransition } from '../page-transition'
import { buildOpenGraph } from '@/lib/seo'
import { clientsQuery, fetchList, productsQuery, testimonialsQuery } from '@/lib/sanity'
import { VALUES } from '@/lib/values'
import { OfficeMap } from './office-map'

export const revalidate = 300

const DESCRIPTION =
  'AppWeave Labs is a product lab in Bengaluru, incorporated in 2024. We experiment with AI, mobile and data, then ship what works. Offices, registered details and what we build.'

export const metadata = {
  title: 'About',
  description: DESCRIPTION,
  openGraph: buildOpenGraph({ title: 'About', description: DESCRIPTION, path: '/about' }),
}

/* Registered identifiers.

   CIN is the one on record in this repo. GSTIN is NOT: it appears nowhere in
   the codebase, so there is nothing here to render and inventing a tax number
   would be worse than omitting it. Fill in the value and the row appears; rows
   with no value are skipped, so a placeholder can never reach the page. */
const REGISTRATION = [
  { label: 'CIN', value: 'U62099KA2024PTC185497' },
  { label: 'GSTIN', value: '29ABACA2569C1ZU' },
]

/* Where we work and meet visitors (Awfis coworking, from 1 Jan 2027). */
const OFFICE = {
  line1: 'Awfis, 6th Floor, Valence Block',
  line2: 'Prestige Tech Park III, Outer Ring Road, Marathahalli',
  city: 'Bengaluru',
  region: 'Karnataka',
  postcode: '560103',
  country: 'India',
  // Pin for the styled map: Awfis, Prestige Technology Park (Google Maps).
  lat: 12.9402523,
  lng: 77.6891438,
}

/* Registered office, as filed with the MCA. Kept as data so it is written once
   and stays in step with the PostalAddress in the JSON-LD in layout.js. */
const ADDRESS = {
  line1: 'Unit 101, Oxford Towers',
  line2: '139 HAL Old Airport Road',
  city: 'Bengaluru',
  region: 'Karnataka',
  postcode: '560008',
  country: 'India',
}

const mapQuery = (a) => [a.line1, a.line2, a.city, a.postcode].join(', ')

/* The lab loop, in the order the work actually happens. */
const LOOP = [
  {
    step: '01',
    name: 'Experiment',
    body: 'Start small. A prototype, a model run or a landing page that answers one question in days, not months.',
  },
  {
    step: '02',
    name: 'Prove',
    body: 'Put it in front of real users and real data. Keep what moves the number, drop what does not.',
  },
  {
    step: '03',
    name: 'Ship',
    body: 'Turn the winner into production software: tested, observable and owned by the people who built it.',
  },
]

export default async function AboutPage() {
  const registered = REGISTRATION.filter((r) => r.value)
  const [{ items: products }, { items: clients }, { items: testimonials }] = await Promise.all([
    fetchList(productsQuery),
    fetchList(clientsQuery),
    fetchList(testimonialsQuery),
  ])
  const voice = testimonials.find((t) => t.quote)

  const stats = [
    { value: '2024', label: 'Incorporated' },
    { value: 'Bengaluru', label: 'Home base' },
    products.length > 0 && { value: String(products.length), label: 'Own products' },
    clients.length > 0 && { value: String(clients.length), label: 'Clients we build for' },
  ].filter(Boolean)

  return (
    <PageTransition>
      <main id="main" className="section page-offset">
        <div className="section-container">
          <header className="section-header">
            <h1 className="section-title">
              Built in Bengaluru, since <span className="mark">2024</span>
            </h1>
            <p className="section-lede">
              A product lab. We experiment with AI, mobile and data, then ship what works, for
              clients and as our own products.
            </p>
          </header>

          <dl className="about-stats">
            {stats.map((s) => (
              <div key={s.label} className="about-stat">
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="about-stack">
            <section className="about-prose">
              <h2 className="about-heading">The short version</h2>
              <p>
                AppWeave Labs was incorporated in Karnataka in 2024 as a private limited
                company. We run small, fast experiments in AI, mobile and data, and turn the
                ones that work into production software. The team is small on purpose: the
                people who run the experiment are the people who ship it.
              </p>
              <p>
                Some experiments become our own products, like Spoolfox, Certifico and
                Portable Monitor. The rest we build for clients: AI apps and agents, React and
                React Native products, data platforms, and fractional CTO engagements.
                Running our own products next to client work is the fastest way we know to
                stay honest about what shipping actually costs.
              </p>

              <section className="about-section about-section--inline">
                <h2 className="about-heading">How the lab works</h2>
                <ol className="about-loop">
                  {LOOP.map((s) => (
                    <li key={s.name} className="about-loop-step">
                      <span className="about-loop-num mono">{s.step}</span>
                      <h3 className="about-card-title">{s.name}</h3>
                      <p>{s.body}</p>
                    </li>
                  ))}
                </ol>
              </section>

              {voice && (
                <figure className="about-voice">
                  <blockquote>&ldquo;{voice.quote}&rdquo;</blockquote>
                  <figcaption>
                    {voice.authorName}
                    {voice.authorRole && `, ${voice.authorRole}`}
                    {voice.clientName && ` · ${voice.clientName}`}
                  </figcaption>
                </figure>
              )}
            </section>

            <div className="about-facts">
              <section className="about-card">
                <h2 className="about-card-title">Meet us at</h2>
                <address className="about-address">
                  {OFFICE.line1}
                  <br />
                  {OFFICE.line2}
                  <br />
                  {OFFICE.city}, {OFFICE.region} {OFFICE.postcode}
                  <br />
                  {OFFICE.country}
                </address>
                <OfficeMap
                  lat={OFFICE.lat}
                  lng={OFFICE.lng}
                  query={mapQuery(OFFICE)}
                  label="Awfis, Prestige Tech Park III"
                />
                <a href="mailto:contact@appweave.tech" className="link-inline">
                  contact@appweave.tech
                </a>
              </section>

              <section className="about-card">
                <h2 className="about-card-title">Registered details</h2>
                <dl className="about-reg">
                  {registered.map((row) => (
                    <div key={row.label} className="about-reg-row">
                      <dt>{row.label}</dt>
                      <dd className="mono">{row.value}</dd>
                    </div>
                  ))}
                  <div className="about-reg-row">
                    <dt>Registered office</dt>
                    <dd>
                      <address className="about-address" style={{ marginBottom: 0 }}>
                        {ADDRESS.line1}
                        <br />
                        {ADDRESS.line2}
                        <br />
                        {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postcode}
                      </address>
                    </dd>
                  </div>
                </dl>
                <p className="about-reg-note">AppWeave Labs Pvt Ltd</p>
              </section>
            </div>
          </div>

          {products.length > 0 && (
            <section className="about-section">
              <h2 className="about-section-title">What came out of the lab</h2>
              <p className="about-section-lede">
                Experiments that earned a life of their own. We build and run these ourselves.
              </p>
              <ul className="about-grid">
                {products.map((p) => (
                  <li key={p._id}>
                    <Link href={`/products/${p.slug?.current}`} className="about-card about-tile">
                      <span className="about-tile-name">{p.name}</span>
                      {p.tagline && <span className="about-tile-body">{p.tagline}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {clients.length > 0 && (
            <section className="about-section">
              <h2 className="about-section-title">Who we build for</h2>
              <ul className="about-grid">
                {clients.map((c) => (
                  <li key={c._id} className="about-card about-tile">
                    <span className="about-tile-name">{c.name}</span>
                    {c.industry && <span className="about-tile-body">{c.industry}</span>}
                  </li>
                ))}
              </ul>
              <Link href="/clients" className="link-inline about-section-link">
                See the client work
              </Link>
            </section>
          )}

          <section className="about-section">
            <h2 className="about-section-title">What we hold to</h2>
            <ul className="about-grid about-grid--3">
              {VALUES.map((v) => (
                <li key={v.name} className="about-card">
                  <h3 className="about-card-title">{v.name}</h3>
                  <p className="about-tile-body">{v.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="hero-actions about-cta">
            <Link href="/contact" className="btn btn-accent">
              Start a project
            </Link>
          </div>
        </div>
      </main>
    </PageTransition>
  )
}
