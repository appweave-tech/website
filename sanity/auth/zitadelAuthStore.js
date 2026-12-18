import { createClient } from '@sanity/client'
import { from, of } from 'rxjs'
import { shareReplay } from 'rxjs/operators'

/* A Studio AuthStore that skips Sanity's own login. The person has already
   signed in with Zitadel; the server handed us an Editor robot token for the
   Studio to talk to Sanity with. Sanity sees every edit as that robot, so the
   name and email shown in the Studio (avatar, presence, comments) are replaced
   with the Zitadel identity, and publish stamps it on the document. */
export function createZitadelAuthStore({ projectId, dataset, token, user }) {
  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'raw',
    token,
    ignoreBrowserTokenWarning: true,
    requestTagPrefix: 'sanity.studio',
  })

  const signedOut = { authenticated: false, currentUser: null, client }

  const state = from(
    client
      .request({ url: '/users/me', tag: 'users.get-current' })
      .then((me) =>
        me?.id
          ? {
              authenticated: true,
              client,
              currentUser: {
                ...me,
                name: user.name || me.name,
                email: user.email || me.email,
                profileImage: user.picture || me.profileImage,
              },
            }
          : signedOut
      )
      .catch((error) => {
        console.error('[studio] Sanity rejected the Studio token:', error?.message || error)
        return signedOut
      })
  ).pipe(shareReplay({ bufferSize: 1, refCount: false }))

  return {
    state,
    token: of(token),
    async logout() {
      window.location.assign('/api/auth/logout')
    },
    async handleCallbackUrl() {
      return { loginMethod: 'token', flow: 'already-authenticated', success: true, durationMs: 0 }
    },
    LoginComponent: StudioSignIn,
  }
}

/* Only reached if Sanity refuses the token (rotated or revoked). */
function StudioSignIn() {
  return (
    <div style={{ padding: '4rem 1.5rem', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <p style={{ marginBottom: '1rem' }}>The Studio could not connect to Sanity with your session.</p>
      <a href="/api/auth/login?returnTo=/studio">Sign in again with Zitadel</a>
    </div>
  )
}
