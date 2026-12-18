import { NextResponse } from 'next/server'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { discovery, extractRoles, oidcConfig, publicOrigin, redirectUri } from '@/lib/auth/oidc'
import { LOGIN_COOKIE, SESSION_COOKIE, SESSION_TTL_SECONDS, cookieOptions, openJwt, sealJwt } from '@/lib/auth/session'

function fail(request, reason) {
  console.error('[auth] sign-in failed:', reason)
  const url = new URL('/studio/denied', publicOrigin(request))
  url.searchParams.set('reason', 'signin')
  const response = NextResponse.redirect(url)
  response.cookies.delete(LOGIN_COOKIE)
  return response
}

export async function GET(request) {
  const params = request.nextUrl.searchParams
  if (params.get('error')) return fail(request, params.get('error'))

  const pending = await openJwt(request.cookies.get(LOGIN_COOKIE)?.value)
  if (!pending || !params.get('code') || params.get('state') !== pending.state) {
    return fail(request, 'state mismatch or expired login')
  }

  const { issuer, clientId, clientSecret } = oidcConfig()
  let endpoints
  try {
    endpoints = await discovery()
  } catch (error) {
    return fail(request, `discovery: ${error.message}`)
  }
  const { token_endpoint, userinfo_endpoint, jwks_uri } = endpoints

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: params.get('code'),
    redirect_uri: redirectUri(request),
    code_verifier: pending.verifier,
    client_id: clientId,
  })
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' }
  if (clientSecret) {
    headers.Authorization = `Basic ${Buffer.from(
      `${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`
    ).toString('base64')}`
  }

  let tokens
  try {
    const tokenRes = await fetch(token_endpoint, { method: 'POST', headers, body, cache: 'no-store' })
    if (!tokenRes.ok) return fail(request, `token endpoint ${tokenRes.status}`)
    tokens = await tokenRes.json()
  } catch (error) {
    return fail(request, `token endpoint: ${error.message}`)
  }

  let idClaims
  try {
    const { payload } = await jwtVerify(tokens.id_token, createRemoteJWKSet(new URL(jwks_uri)), {
      issuer,
      audience: clientId,
    })
    idClaims = payload
  } catch (error) {
    return fail(request, `id_token invalid: ${error.message}`)
  }
  if (idClaims.nonce !== pending.nonce) return fail(request, 'nonce mismatch')

  /* Roles come from userinfo so they are present whether or not the app is set
     to put them in the ID token. */
  let info = {}
  try {
    const infoRes = await fetch(userinfo_endpoint, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      cache: 'no-store',
    })
    if (infoRes.ok) info = await infoRes.json()
  } catch (error) {
    console.error('[auth] userinfo failed, using ID token claims only:', error?.message || error)
  }
  if (info.sub && info.sub !== idClaims.sub) return fail(request, 'userinfo subject mismatch')

  const roles = extractRoles({ ...idClaims, ...info })
  const session = await sealJwt(
    {
      sub: idClaims.sub,
      name: info.name || idClaims.name,
      email: info.email || idClaims.email,
      picture: info.picture || idClaims.picture,
      roles,
      /* Kept only as the id_token_hint for Zitadel's logout. */
      idt: tokens.id_token,
    },
    SESSION_TTL_SECONDS
  )

  const response = NextResponse.redirect(new URL(pending.returnTo || '/studio', publicOrigin(request)))
  response.cookies.delete(LOGIN_COOKIE)
  response.cookies.set(SESSION_COOKIE, session, cookieOptions(SESSION_TTL_SECONDS))
  response.headers.set('Cache-Control', 'no-store')
  return response
}
