import { fetchList, careersQuery, employerRatingsQuery } from '@/lib/sanity'
import { buildOpenGraph } from '@/lib/seo'
import { PageTransition } from '../page-transition'

/* Content comes from Sanity. Without this the page is frozen at build time and a
   publish in the Studio never reaches visitors until the next deploy. Regenerate
   in the background at most every five minutes. */
export const revalidate = 300

// Distinguishes an outage from an empty list: the empty state makes a factual
// claim ('nothing published') that would be false if the CMS is unreachable.
// cache() means generateMetadata and the component share one Sanity request.
async function getCareers() {
  return fetchList(careersQuery)
}

const typeLabels = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  'contract': 'Contract',
  'internship': 'Internship',
  'freelance': 'Freelance',
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function Star() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z" />
    </svg>
  )
}

const siteList = new Intl.ListFormat('en-US')

// lastChecked is a plain date, which JavaScript reads as midnight UTC. Without the
// time zone, the first of a month would show as the month before on some servers.
function formatMonth(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

const TITLE = 'Careers'
const DESCRIPTION =
  'Open roles at AppWeave Labs. Join a boutique studio building AI applications, mobile apps, and data platforms.'

// noindex while there are no open roles — see the note in app/blog/page.js. The
// page stays in the nav because 'no open roles right now' is genuinely useful to
// a human; it just should not be competing in search as a thin page.
export async function generateMetadata() {
  const { items, failed } = await getCareers()
  const isEmpty = !failed && items.length === 0

  return {
    title: TITLE,
    description: DESCRIPTION,
    openGraph: buildOpenGraph({ title: TITLE, description: DESCRIPTION, path: '/careers' }),
    ...(isEmpty && { robots: { index: false, follow: true } }),
  }
}

export default async function CareersPage() {
  const [{ items: careers, failed }, { items: ratings }] = await Promise.all([
    getCareers(),
    fetchList(employerRatingsQuery),
  ])
  const ratingsWithCategories = ratings.filter((rating) => rating.categoryScores?.length > 0)

  return (
    <PageTransition>
  <main id="main" className="section page-offset">
        <div className="section-container">
          <header className="section-header">
            <h1 className="section-title">
              Build your <span className="mark">career</span> at AppWeave
            </h1>
            <p className="section-lede">
              We hire people who want to own what they ship. Small team, real products, and no
              layers between you and the work.
            </p>
          </header>

          {failed ? (
            <div className="empty-state empty-state--error" role="alert">
              <h2>We couldn&apos;t load our open roles</h2>
              <p>
                Something went wrong on our side, so this list may be incomplete. Try again in
                a moment, or write to us directly and we&apos;ll tell you what we&apos;re hiring for.
              </p>
              <a href="mailto:careers@appweave.tech" className="btn btn-secondary">
                Email us instead
              </a>
            </div>
          ) : careers.length > 0 ? (
            <div className="job-grid">
              {careers.map((job) => (
                <article key={job._id} className="job-card">
                  <div className="job-head">
                    <h2 className="job-title">{job.title}</h2>
                    <span className="badge badge--live">
                      <span className="badge-dot" aria-hidden="true" />
                      {typeLabels[job.type] || job.type}
                    </span>
                  </div>
                  <p className="job-meta">
                    {job.location && (
                      <span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        {job.location}
                      </span>
                    )}
                    {job.department && (
                      <span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
                          <path d="M14 9h4a2 2 0 0 1 2 2v10" />
                          <path d="M2 21h20M8 7h2M8 11h2M8 15h2" />
                        </svg>
                        {job.department}
                      </span>
                    )}
                  </p>
                  {job.shortDescription && (
                    <p className="job-body">{job.shortDescription}</p>
                  )}
                  {/* No per-role detail route exists yet, so applications go straight to email */}
                  <a
                    href={`mailto:${job.applyEmail || 'careers@appweave.tech'}?subject=${encodeURIComponent(`Application: ${job.title}`)}`}
                    className="card-cta"
                  >
                    Apply for this role
                    <ArrowRight />
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No open roles right now</h2>
              <p>
                We hire in bursts, and between them this list is genuinely empty. If you think
                you would be a fit anyway, write to us and tell us what you want to build.
              </p>
              <a href="mailto:careers@appweave.tech" className="btn btn-secondary">
                Send us a note
              </a>
            </div>
          )}

          {/* Hidden until Sanity has at least one rating switched on. */}
          {ratings.length > 0 && (
            <section className="ratings" aria-labelledby="ratings-title">
              <h2 id="ratings-title" className="ratings-title">
                Rated on {siteList.format(ratings.map((rating) => rating.siteName))}
              </h2>
              <div className="ratings-sources">
                {ratings.map(({ _id, siteName, profileUrl, score, reviewCount, lastChecked }) => (
                  <div key={_id} className="rating-source">
                    <h3>{siteName}</h3>
                    <p className="rating-overall">
                      {score.toFixed(1)}
                      <Star />
                    </p>
                    <p className="rating-note">
                      From {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}, as of{' '}
                      {formatMonth(lastChecked)}
                    </p>
                    <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="link-inline">
                      See our {siteName} profile
                      <ArrowRight />
                    </a>
                  </div>
                ))}
              </div>
              {ratingsWithCategories.map(({ _id, siteName, categoryScores }) => (
                <div key={_id}>
                  <h3 className="ratings-subtitle">{siteName} scores by category</h3>
                  <dl className="ratings-grid">
                    {categoryScores.map(({ _key, label, score }) => (
                      <div key={_key} className="rating">
                        <dt>{label}</dt>
                        <dd>
                          {score.toFixed(1)}
                          <Star />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </section>
          )}
        </div>
      </main>
    </PageTransition>
  )
}
