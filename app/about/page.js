import Link from 'next/link'
import { PageTransition } from '../page-transition'
import { buildOpenGraph } from '@/lib/seo'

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

/* Google Maps embed by search query: no API key, and nothing loads until the
   card scrolls near the viewport. */
function OfficeMap({ query, label }) {
  const q = encodeURIComponent(query)
  return (
    <div className="about-map">
      <iframe
        title={`Map: ${label}`}
        src={`https://www.google.com/maps?q=${q}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="link-inline about-map-link"
      >
        Open in Google Maps
      </a>
    </div>
  )
}

const mapQuery = (a) => [a.line1, a.line2, a.city, a.postcode].join(', ')

export default function AboutPage() {
  const registered = REGISTRATION.filter((r) => r.value)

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
              {/* TODO: founding story, headcount, and any milestones worth naming.
                  Left out rather than invented, since none of it is recorded in
                  this repo and an About page is all factual claims. */}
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
                <OfficeMap query={mapQuery(OFFICE)} label="Awfis, Prestige Tech Park III" />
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
                <OfficeMap query={mapQuery(ADDRESS)} label="Registered office, Oxford Towers" />
                <p className="about-reg-note">AppWeave Labs Pvt Ltd</p>
              </section>
            </div>
          </div>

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
