import { permanentRedirect } from 'next/navigation'

// The listing was folded into the homepage for good, so this is a permanent
// redirect (308), as in app/clients/page.js. Product detail pages stay at
// /products/[slug].
export default function ProductsPage() {
  permanentRedirect('/#products')
}
