/* Google Maps styles for the office map on /about, from Snazzy Maps
   (snazzymaps.com, styles there are free to use):
   - dark:  "Shades of Grey"     https://snazzymaps.com/style/38/shades-of-grey
   - light: "Subtle Grayscale"   https://snazzymaps.com/style/15/subtle-grayscale
   Neutral greys on purpose, so the only colour on the map is the accent pin. */

export const MAP_STYLE_DARK = [
  { featureType: 'all', elementType: 'labels.text.fill', stylers: [{ saturation: 36 }, { color: '#000000' }, { lightness: 40 }] },
  { featureType: 'all', elementType: 'labels.text.stroke', stylers: [{ visibility: 'on' }, { color: '#000000' }, { lightness: 16 }] },
  { featureType: 'all', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry.fill', stylers: [{ color: '#000000' }, { lightness: 20 }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#000000' }, { lightness: 17 }, { weight: 1.2 }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#000000' }, { lightness: 20 }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#000000' }, { lightness: 21 }] },
  { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#000000' }, { lightness: 17 }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#000000' }, { lightness: 29 }, { weight: 0.2 }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#000000' }, { lightness: 18 }] },
  { featureType: 'road.local', elementType: 'geometry', stylers: [{ color: '#000000' }, { lightness: 16 }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#000000' }, { lightness: 19 }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000000' }, { lightness: 17 }] },
]

export const MAP_STYLE_LIGHT = [
  { featureType: 'administrative', elementType: 'all', stylers: [{ saturation: -100 }] },
  { featureType: 'administrative.province', elementType: 'all', stylers: [{ visibility: 'off' }] },
  { featureType: 'landscape', elementType: 'all', stylers: [{ saturation: -100 }, { lightness: 65 }, { visibility: 'on' }] },
  { featureType: 'poi', elementType: 'all', stylers: [{ saturation: -100 }, { lightness: 50 }, { visibility: 'simplified' }] },
  { featureType: 'road', elementType: 'all', stylers: [{ saturation: -100 }] },
  { featureType: 'road.highway', elementType: 'all', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'road.arterial', elementType: 'all', stylers: [{ lightness: 30 }] },
  { featureType: 'road.local', elementType: 'all', stylers: [{ lightness: 40 }] },
  { featureType: 'transit', elementType: 'all', stylers: [{ saturation: -100 }, { visibility: 'simplified' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ hue: '#ffff00' }, { lightness: -25 }, { saturation: -97 }] },
  { featureType: 'water', elementType: 'labels', stylers: [{ lightness: -25 }, { saturation: -100 }] },
]
