import { getSession } from '@/lib/auth/session'
import { hasStudioAccess } from '@/lib/auth/roles'

/* Hands the Studio its Sanity credentials, but only to a browser holding a
   valid Zitadel session with one of the Studio roles. SANITY_STUDIO_TOKEN is
   the project's one Editor token (the contact form writes with it too); it
   never appears in HTML or the JS bundle, only in this uncached response. */
export async function GET() {
  const session = await getSession()
  if (!session) return Response.json({ error: 'signed-out' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  if (!hasStudioAccess(session.roles)) {
    return Response.json({ error: 'no-role' }, { status: 403, headers: { 'Cache-Control': 'no-store' } })
  }

  const token = process.env.SANITY_STUDIO_TOKEN
  if (!token) {
    return Response.json({ error: 'not-configured' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }

  return Response.json(
    {
      token,
      user: { id: session.sub, name: session.name, email: session.email, picture: session.picture },
      roles: session.roles,
    },
    { headers: { 'Cache-Control': 'no-store, private' } }
  )
}
