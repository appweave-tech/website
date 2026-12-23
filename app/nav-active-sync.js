'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/* The nav underline is set by an inline script in layout.js that only ran on
   first load, back/forward and its own anchor handler. Next.js Link
   navigations skipped it, so after About -> Home the About link stayed
   underlined. Re-run it whenever the route changes. */
export function NavActiveSync() {
  const pathname = usePathname()
  useEffect(() => {
    window.__updateActiveNav?.()
  }, [pathname])
  return null
}
