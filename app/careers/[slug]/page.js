import Link from 'next/link'
import { notFound } from 'next/navigation'
import { client, careerQuery, careerSlugsQuery, throwIfConfigured } from '@/lib/sanity'
import { buildOpenGraph, metaDescription } from '@/lib/seo'
import { PageTransition } from '../../page-transition'

/* Content comes from Sanity. Without this the page is frozen at build time and a
   publish in the Studio never reaches visitors until the next deploy. Regenerate
   in the background at most every five minutes. */
export const revalidate = 300

const baseUrl = 'https://appweave.tech'
const DEFAULT_APPLY_EMAIL = 'careers@appweave.tech'

// Where people in remote roles can be based.
const REMOTE_COUNTRY = 'India'

const typeLabels = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  'contract': 'Contract',
  'internship': 'Internship',
  'freelance': 'Freelance',
}

// schema.org JobPosting employmentType values
const schemaEmploymentTypes = {
  'full-time': 'FULL_TIME',
  'part-time': 'PART_TIME',
  'contract': 'CONTRACTOR',
  'internship': 'INTERN',
  'freelance': 'CONTRACTOR',
}

async function getCareer(slug) {
  try {
    return await client.fetch(careerQuery, { slug })
  } catch (error) {
    console.error('Error fetching career:', error)
    throwIfConfigured(error)
    return null
  }
}

export async function generateStaticParams() {
  try {
    const slugs = await client.fetch(careerSlugsQuery)
    return slugs.map((item) => ({ slug: item.slug }))
  } catch (error) {
    return []
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const job = await getCareer(slug)

  if (!job) {
    return { title: 'Role Not Found', robots: { index: false, follow: true } }
  }

  const title = `${job.title} | Careers`
  const description = metaDescription(job.shortDescription)
  const path = `/careers/${slug}`

  return {
    title,
    description,
    openGraph: buildOpenGraph({ title, description, path }),
    alternates: { canonical: `${baseUrl}${path}` },
  }
}

function applyHref(job) {
  if (job.applyUrl) return job.applyUrl
  const email = job.applyEmail || DEFAULT_APPLY_EMAIL
  return `mailto:${email}?subject=${encodeURIComponent(`Application: ${job.title}`)}`
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function Section({ title, items }) {
  const list = (items || []).filter(Boolean)
  if (list.length === 0) return null
  return (
    <section>
      <h2>{title}</h2>
      <ul>
        {list.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/* JobPosting wants the full description as HTML. Built from the same lists the
   page renders so the structured data never claims more than visitors can read. */
function jobDescriptionHtml(job) {
  const parts = []
  if (job.shortDescription) parts.push(`<p>${escapeHtml(job.shortDescription)}</p>`)
  for (const [heading, items] of [
    ['Responsibilities', job.responsibilities],
    ['Requirements', job.requirements],
    ['Nice to have', job.niceToHave],
    ['Benefits', job.benefits],
  ]) {
    const list = (items || []).filter(Boolean)
    if (list.length === 0) continue
    parts.push(`<h2>${heading}</h2><ul>${list.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`)
  }
  return parts.join('')
}

export default async function CareerPage({ params }) {
  const { slug } = await params
  const job = await getCareer(slug)

  if (!job) {
    notFound()
  }

  const isRemote = /remote/i.test(job.location || '')
  const url = `${baseUrl}/careers/${slug}`

  const jobSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": job.title,
    "description": jobDescriptionHtml(job),
    "datePosted": job.publishedAt || job._updatedAt,
    ...(schemaEmploymentTypes[job.type] && { "employmentType": schemaEmploymentTypes[job.type] }),
    "hiringOrganization": {
      "@type": "Organization",
      "name": "AppWeave Labs",
      "sameAs": baseUrl,
      "logo": `${baseUrl}/logo-dark.svg`,
    },
    /* Google accepts a job without a street address only when it is fully remote
       AND says where applicants may live. Without the country, remote roles are
       left out of Google's job results. The page shows the same country. */
    ...(isRemote && {
      "jobLocationType": "TELECOMMUTE",
      "applicantLocationRequirements": { "@type": "Country", "name": REMOTE_COUNTRY },
    }),
    "url": url,
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": baseUrl },
      { "@type": "ListItem", "position": 2, "name": "Careers", "item": `${baseUrl}/careers` },
      { "@type": "ListItem", "position": 3, "name": job.title, "item": url },
    ],
  }

  const facts = [
    { label: 'Type', value: typeLabels[job.type] || job.type },
    { label: 'Location', value: isRemote && !job.location.includes(REMOTE_COUNTRY) ? `${job.location} (${REMOTE_COUNTRY})` : job.location },
    { label: 'Team', value: job.department },
    { label: 'Compensation', value: job.salaryRange },
  ].filter((fact) => fact.value)

  const href = applyHref(job)
  const isExternal = Boolean(job.applyUrl)

  return (
    <PageTransition>
      <main id="main" className="section page-offset">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema).replace(/</g, '\\u003c') }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') }} />
        <div className="section-container">
          <Link href="/careers" className="back-link" transitionTypes={['nav-back']}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Back to careers
          </Link>

          <article>
            <header className="post-header">
              {job.department && (
                <div className="post-meta">
                  <span className="post-category">{job.department}</span>
                </div>
              )}
              <h1 className="post-title">{job.title}</h1>
              {job.shortDescription && (
                <p className="post-excerpt">{job.shortDescription}</p>
              )}
            </header>

            <div className="job-layout">
            <div className="post-content job-main">
              <Section title="What you'll do" items={job.responsibilities} />
              <Section title="What we're looking for" items={job.requirements} />
              <Section title="Nice to have" items={job.niceToHave} />
              <Section title="What you get" items={job.benefits} />
            </div>

            <aside className="job-aside">
            {facts.length > 0 && (
              <dl className="job-facts">
                {facts.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <section className="job-apply" aria-labelledby="apply-title">
              <h2 id="apply-title">Interested?</h2>
              <p>
                {isExternal
                  ? 'Apply through the form linked below.'
                  : <>Send your CV, plus a GitHub or portfolio link if you have one, to{' '}
                      <a href={href} className="link-inline">{job.applyEmail || DEFAULT_APPLY_EMAIL}</a>.</>}
              </p>
              <a
                href={href}
                className="btn btn-primary"
                {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
              >
                Apply for this role
                <ArrowRight />
              </a>
            </section>
            </aside>
            </div>
          </article>
        </div>
      </main>
    </PageTransition>
  )
}
