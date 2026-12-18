'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { NextStudio } from 'next-sanity/studio'
import { createStudioConfig } from '../../../sanity/studioConfig'

/* Fetches the Studio credentials for the signed-in Zitadel user from an
   uncached endpoint, then mounts the Studio with a config built for their
   roles. The token never sits in the page HTML. */
export default function StudioClient() {
  const [session, setSession] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/studio/session', { cache: 'no-store', credentials: 'same-origin' })
      .then(async (res) => {
        if (res.status === 401) {
          window.location.assign(`/api/auth/login?returnTo=${encodeURIComponent(window.location.pathname)}`)
          return
        }
        if (res.status === 403) {
          window.location.assign('/studio/denied')
          return
        }
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`)
        const data = await res.json()
        if (!cancelled) setSession(data)
      })
      .catch((err) => !cancelled && setError(err.message))
    return () => {
      cancelled = true
    }
  }, [])

  const config = useMemo(() => (session ? createStudioConfig(session) : null), [session])

  if (error) {
    return (
      <div style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p>The Studio is not available right now ({error}).</p>
      </div>
    )
  }
  const loading = (
    <div style={{ padding: '4rem 1.5rem', textAlign: 'center' }} aria-busy="true">
      Loading Studio…
    </div>
  )
  if (!config) return loading
  /* .studio-shell tells globals.css to drop the site's fixed header, footer and
     skip link, which otherwise show through behind the Studio's own top bar. */
  return (
    <div className="studio-shell">
      {/* Studio 7 suspends while it loads. */}
      <Suspense fallback={loading}>
        <NextStudio config={config} />
      </Suspense>
    </div>
  )
}
