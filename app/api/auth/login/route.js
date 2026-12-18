import { NextResponse } from 'next/server'
import { discovery, oidcConfig, pkceChallenge, publicOrigin, randomString, redirectUri, safeReturnTo, scopes } from '@/lib/auth/oidc'
import { LOGIN_COOKIE, cookieOptions, sealJwt } from '@/lib/auth/session'

/* Starts the Zitadel sign-in: authorization code flow with PKCE. state, nonce
   and the verifier ride in a short-lived signed cookie so the callback can
   check that it is answering the request this browser made. */
export async function GET(request) {
  let clientId, authorization_endpoint
  try {
    clientId = oidcConfig().clientId
    authorization_endpoint = (await discovery()).authorization_endpoint
  } catch (error) {
    console.error('[auth] cannot start sign-in:', error?.message || error)
    return NextResponse.redirect(new URL('/studio/denied?reason=signin', publicOrigin(request)))
  }

  const state = randomString()
  const nonce = randomString()
  const verifier = randomString(48)
  const returnTo = safeReturnTo(request.nextUrl.searchParams.get('returnTo'))

  const url = new URL(authorization_endpoint)
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri(request),
    scope: scopes(),
    state,
    nonce,
    code_challenge: await pkceChallenge(verifier),
    code_challenge_method: 'S256',
    /* "Sign in with another account" passes prompt=select_account so Zitadel
       shows its account picker instead of reusing the current session. */
    ...(request.nextUrl.searchParams.get('prompt') === 'select_account' && { prompt: 'select_account' }),
  }).toString()

  const response = NextResponse.redirect(url)
  response.cookies.set(
    LOGIN_COOKIE,
    await sealJwt({ state, nonce, verifier, returnTo }, 600),
    cookieOptions(600)
  )
  response.headers.set('Cache-Control', 'no-store')
  return response
}
