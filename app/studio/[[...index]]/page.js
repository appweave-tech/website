import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/session'
import { hasStudioAccess } from '@/lib/auth/roles'
import StudioClient from './StudioClient'

/* Sign-in happens here, on the server, before any Studio code loads: no Zitadel
   session means a redirect to Zitadel, and a session without a Studio role
   gets the access-denied page instead of the CMS. */
export default async function StudioPage({ params }) {
  const session = await getSession()
  if (!session) {
    const { index = [] } = await params
    const returnTo = `/studio${index.length ? `/${index.map(encodeURIComponent).join('/')}` : ''}`
    redirect(`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`)
  }
  if (!hasStudioAccess(session.roles)) redirect('/studio/denied')

  return <StudioClient />
}
