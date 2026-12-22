'use client'

import { useEffect, useRef, useState } from 'react'
import { MAP_STYLE_DARK, MAP_STYLE_LIGHT } from '@/lib/map-styles'

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

const isLight = () => document.documentElement.getAttribute('data-theme') === 'light'

/* One shared loader: the script tag is added once, however many maps mount. */
let loader
function loadGoogleMaps() {
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps)
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      window.__appweaveMapsReady = () => resolve(window.google.maps)
      const s = document.createElement('script')
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&callback=__appweaveMapsReady`
      s.async = true
      s.onerror = reject
      document.head.appendChild(s)
    })
  }
  return loader
}

/* Accent-coloured pin, so it is the one spot of colour on the grey map. */
const pin = (color) =>
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="44" viewBox="0 0 32 44"><path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 28 16 28s16-16 16-28C32 7.2 24.8 0 16 0z" fill="${color}"/><circle cx="16" cy="16" r="6" fill="#fff"/></svg>`,
  )

/* Styled Google map (Snazzy Maps styles) that follows the site's theme toggle.
   Without NEXT_PUBLIC_GOOGLE_MAPS_API_KEY it falls back to the keyless embed,
   greyed in CSS so it still sits quietly in the page. Nothing loads until the
   map scrolls near the viewport. */
export function OfficeMap({ lat, lng, query, label }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  const q = encodeURIComponent(query)
  const styled = Boolean(KEY) && !failed

  useEffect(() => {
    if (!styled || !ref.current) return
    const el = ref.current
    let map
    let marker
    let themeObserver
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        loadGoogleMaps()
          .then((maps) => {
            const light = isLight()
            map = new maps.Map(el, {
              center: { lat, lng },
              zoom: 16,
              styles: light ? MAP_STYLE_LIGHT : MAP_STYLE_DARK,
              disableDefaultUI: true,
              zoomControl: true,
              gestureHandling: 'cooperative',
              backgroundColor: light ? '#f2f2f2' : '#141414',
            })
            const accent = () =>
              getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e97060'
            marker = new maps.Marker({
              position: { lat, lng },
              map,
              title: label,
              icon: { url: pin(accent()), scaledSize: new maps.Size(32, 44), anchor: new maps.Point(16, 44) },
            })
            themeObserver = new MutationObserver(() => {
              map.setOptions({ styles: isLight() ? MAP_STYLE_LIGHT : MAP_STYLE_DARK })
              marker.setIcon({ url: pin(accent()), scaledSize: new maps.Size(32, 44), anchor: new maps.Point(16, 44) })
            })
            themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
          })
          .catch(() => setFailed(true))
      },
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      themeObserver?.disconnect()
    }
  }, [styled, lat, lng, label])

  return (
    <div className="about-map">
      {styled ? (
        <div ref={ref} className="about-map-canvas" role="region" aria-label={`Map: ${label}`} />
      ) : (
        <iframe
          className="about-map-canvas about-map-canvas--plain"
          title={`Map: ${label}`}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      )}
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="link-inline about-map-link"
      >
        Open in Google Maps
      </a>
    </div>
  )
}
