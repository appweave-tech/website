import 'server-only'
import { STUDIO_ROLES } from './roles'

const DEFAULT_ISSUER = 'https://auth-f3kcm3.ch1.zitadel.cloud'
/* Public identifier of the "appweave-website" Zitadel app; not a secret. */
const DEFAULT_CLIENT_ID = '404504979752184203'

export function oidcConfig() {
  const issuer = (process.env.ZITADEL_ISSUER || DEFAULT_ISSUER).replace(/\/$/, '')
  const clientId = process.env.ZITADEL_CLIENT_ID || DEFAULT_CLIENT_ID
  return {
    issuer,
    clientId,
    /* Optional: a PKCE-only (public) app needs no secret. */
    clientSecret: process.env.ZITADEL_CLIENT_SECRET || undefined,
    projectId: process.env.ZITADEL_PROJECT_ID || undefined,
  }
}

let discoveryCache
export async function discovery() {
  const { issuer } = oidcConfig()
  if (discoveryCache?.issuer === issuer) return discoveryCache.doc
  const res = await fetch(`${issuer}/.well-known/openid-configuration`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`OIDC discovery failed: ${res.status}`)
  const doc = await res.json()
  discoveryCache = { issuer, doc }
  return doc
}

/* The public origin the browser used. AUTH_URL wins so the redirect URI stays
   exactly what is registered in Zitadel even behind Cloudflare and Netlify. */
export function publicOrigin(request) {
  return (process.env.AUTH_URL || request.nextUrl.origin).replace(/\/$/, '')
}

export function redirectUri(request) {
  return `${publicOrigin(request)}/api/auth/callback`
}

function base64url(bytes) {
  return Buffer.from(bytes).toString('base64url')
}

export function randomString(bytes = 32) {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)))
}

export async function pkceChallenge(verifier) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64url(new Uint8Array(digest))
}

/* Scopes that make Zitadel include the user's role grants in userinfo. The
   project audience scope is only needed when the app lives in a different
   project from the roles. */
export function scopes() {
  const { projectId } = oidcConfig()
  const list = ['openid', 'profile', 'email', 'urn:zitadel:iam:org:projects:roles']
  if (projectId) list.push(`urn:zitadel:iam:org:project:id:${projectId}:aud`)
  return list.join(' ')
}

/* Zitadel puts role grants under `urn:zitadel:iam:org:project:roles` and, per
   project, `urn:zitadel:iam:org:project:<id>:roles`; each is an object keyed by
   role key. Only the three Studio roles are kept. */
export function extractRoles(claims = {}) {
  const roles = new Set()
  for (const [claim, value] of Object.entries(claims)) {
    if (!/^urn:zitadel:iam:org:project:(?:[^:]+:)?roles$/.test(claim)) continue
    if (value && typeof value === 'object') {
      for (const key of Object.keys(value)) roles.add(key)
    }
  }
  return [...roles].filter((role) => STUDIO_ROLES.includes(role))
}

export function safeReturnTo(value) {
  /* Only same-site paths, so the login flow cannot be used as an open redirect. */
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return '/studio'
  return value
}
