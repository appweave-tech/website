import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'aw_session'
export const LOGIN_COOKIE = 'aw_oidc'
export const SESSION_TTL_SECONDS = 8 * 60 * 60

function secretKey() {
  const secret = process.env.AUTH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must be set to at least 32 random characters')
  }
  return new TextEncoder().encode(secret)
}

export async function sealJwt(payload, ttlSeconds) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secretKey())
}

export async function openJwt(token) {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ['HS256'] })
    return payload
  } catch {
    return null
  }
}

/* The signed-in person, or null. Safe to call from Server Components and Route
   Handlers; a missing or tampered cookie simply reads as signed out. */
export async function getSession() {
  const store = await cookies()
  const session = await openJwt(store.get(SESSION_COOKIE)?.value)
  if (!session?.sub) return null
  return {
    sub: session.sub,
    name: session.name || session.email || 'AppWeave user',
    email: session.email || '',
    picture: session.picture || undefined,
    roles: Array.isArray(session.roles) ? session.roles : [],
    idToken: session.idt,
  }
}

export const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge,
})
