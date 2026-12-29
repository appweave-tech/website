import Link from 'next/link'
import { PageTransition } from '../page-transition'
import { buildOpenGraph } from '@/lib/seo'

// Description was previously absent, so this page inherited the homepage's and
// shipped a duplicate meta description.
const DESCRIPTION =
  'How AppWeave Labs collects, uses, and protects the information you share with us through this site and our contact form.'

export const metadata = {
  title: 'Privacy Policy',
  description: DESCRIPTION,
  openGraph: buildOpenGraph({ title: 'Privacy Policy', description: DESCRIPTION, path: '/privacy' }),
}

export default function PrivacyPolicy() {
  return (
    <PageTransition>
  <main id="main" className="doc-page">
        <div className="doc-container">
          <Link href="/" className="back-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back to home
          </Link>

          <h1 className="doc-title">Privacy policy</h1>
          <p className="doc-updated">Last updated: December 2026</p>

          <div className="doc-body">
            <p>This policy explains how AppWeave Labs Pvt Ltd (&ldquo;AppWeave&rdquo;, &ldquo;we&rdquo;) handles personal data collected through appweave.tech. We process it in line with India&apos;s Digital Personal Data Protection Act, 2023.</p>

            <h2>Information we collect</h2>
            <p>When you use our contact form, we collect your name, email address, company name, budget range and project details. If you email us, for example to apply for a role at careers@appweave.tech, we receive whatever you choose to send, such as your CV. Like most websites, our hosting providers also log standard technical details such as IP address and browser type.</p>

            <h2>How we use your information</h2>
            <p>We use the information you provide only to respond to your enquiry, discuss potential projects or consider your application. We do not sell or rent your personal data, and we do not use it for advertising.</p>

            <h2>Service providers</h2>
            <p>We rely on a few providers to run this site, and they process data on our behalf: Netlify (hosting), Cloudflare (network and security), Sanity (stores contact form submissions), Brevo and Slack (send them to our team) and Google (Analytics, and the map on our About page). Each handles data under its own privacy terms.</p>

            <h2>Cookies and analytics</h2>
            <p>We use a single localStorage item to remember your theme preference (dark or light mode).</p>
            <p>We use Google Analytics (GA4) to understand how visitors use the site, for example which pages are visited, for how long, and where visitors came from. It may set cookies. We use this only to improve the site. The map on our About page is provided by Google Maps, which may also set cookies when it loads. Google processes this data under <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google&apos;s privacy policy</a>.</p>

            <h2>How long we keep it</h2>
            <p>We keep enquiries and applications for as long as we need them to respond and follow up, and delete them when they are no longer needed, unless the law requires us to keep them longer.</p>

            <h2>Your rights</h2>
            <p>You can ask us to tell you what personal data we hold about you, to correct or update it, or to delete it, and you can withdraw consent at any time. Write to <a href="mailto:contact@appweave.tech">contact@appweave.tech</a> and we will reply within 30 days. If you are not satisfied with our response, you may approach the Data Protection Board of India.</p>

            <h2>Data security</h2>
            <p>We take reasonable measures to protect the information you provide. However, no method of transmission over the internet is completely secure.</p>

            <h2>Contact</h2>
            <p>For any questions about this policy or your data, write to us at <a href="mailto:contact@appweave.tech">contact@appweave.tech</a>, or by post to AppWeave Labs Pvt Ltd, Unit 101, Oxford Towers, 139 HAL Old Airport Road, Bengaluru, Karnataka 560008.</p>
          </div>
        </div>
      </main>
    </PageTransition>
  )
}
