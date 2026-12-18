import { NextResponse } from 'next/server'
import { discovery, oidcConfig, publicOrigin } from '@/lib/auth/oidc'
import { SESSION_COOKIE, getSession } from '@/lib/auth/session'

/* Clears the site session, then ends the Zitadel session too so the next visit
   to /studio asks for credentials again rather than silently signing back in. */
export async function GET(request) {
  const session = await getSession()
  const home = `${publicOrigin(request)}/`
  let target = home

  try {
    const { end_session_endpoint } = await discovery()
    if (end_session_endpoint) {
      const url = new URL(end_session_endpoint)
      url.searchParams.set('client_id', oidcConfig().clientId)
      url.searchParams.set('post_logout_redirect_uri', home)
      if (session?.idToken) url.searchParams.set('id_token_hint', session.idToken)
      target = url.toString()
    }
  } catch (error) {
    console.error('[auth] logout discovery failed:', error?.message || error)
  }

  const response = NextResponse.redirect(target)
  response.cookies.delete(SESSION_COOKIE)
  response.headers.set('Cache-Control', 'no-store')
  return response
}
