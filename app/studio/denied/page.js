import Link from 'next/link'
import { getSession } from '@/lib/auth/session'

export const metadata = { title: 'Studio access' }

export default async function StudioDeniedPage({ searchParams }) {
  const { reason } = await searchParams
  const session = await getSession()
  const signInFailed = reason === 'signin'

  return (
    <main id="main" className="section-container" style={{ padding: '8rem 1.5rem', maxWidth: 560 }}>
      <h1 className="section-title">{signInFailed ? 'Sign-in failed' : 'No Studio access'}</h1>
      <p className="section-lede" style={{ marginTop: '1rem' }}>
        {signInFailed
          ? 'Zitadel could not complete the sign-in. Please try again.'
          : `${session?.email || 'This account'} is signed in, but has none of the Studio roles (site:admin, careers:manager, blog:author). Ask an AppWeave admin to grant one in Zitadel.`}
      </p>
      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
        <a
          className="btn btn-primary"
          href={`/api/auth/login?returnTo=/studio${signInFailed ? '' : '&prompt=select_account'}`}
        >
          {signInFailed ? 'Try again' : 'Sign in with another account'}
        </a>
        {session && (
          <a className="btn btn-secondary" href="/api/auth/logout">
            Sign out
          </a>
        )}
        <Link className="btn btn-secondary" href="/">
          Back to the site
        </Link>
      </div>
    </main>
  )
}
