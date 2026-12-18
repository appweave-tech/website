import { useFormValue } from 'sanity'
import { Badge, Box, Card, Flex, Stack, Text } from '@sanity/ui'

const SITE_URL = 'https://appweave.tech'

/* Plain text of a Portable Text body, for word counts and keyword checks. */
function bodyText(body) {
  if (!Array.isArray(body)) return ''
  return body
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children || []).map((child) => child.text || '').join(''))
    .join(' ')
}

function includesPhrase(haystack, phrase) {
  if (!haystack || !phrase) return false
  return haystack.toLowerCase().includes(phrase.toLowerCase())
}

/* Each check is advice, never a publish blocker: the green/amber list is there
   so an author can see at a glance what search will show and what is missing. */
function runChecks(doc, seo) {
  const title = seo?.metaTitle || doc?.title || ''
  const description = seo?.metaDescription || doc?.excerpt || ''
  const keyword = seo?.focusKeyword?.trim()
  const slug = doc?.slug?.current || ''
  const text = bodyText(doc?.body)
  const words = text.split(/\s+/).filter(Boolean).length
  const hasShareImage = Boolean(seo?.ogImage?.asset || doc?.mainImage?.asset)

  const checks = [
    { ok: title.length >= 30 && title.length <= 60, label: `Title is ${title.length} characters (aim for 30 to 60)` },
    { ok: description.length >= 70 && description.length <= 160, label: `Description is ${description.length} characters (aim for 70 to 160)` },
    { ok: hasShareImage, label: hasShareImage ? 'Has a social share image' : 'Add a cover or social share image' },
    { ok: !doc?.mainImage?.asset || Boolean(doc?.mainImage?.alt), label: 'Cover image has alt text' },
    { ok: words >= 300, label: `Body is ${words} words (300+ ranks better)` },
  ]

  if (keyword) {
    const slugKeyword = keyword.toLowerCase().replace(/\s+/g, '-')
    checks.push(
      { ok: includesPhrase(title, keyword), label: 'Focus keyword is in the title' },
      { ok: includesPhrase(description, keyword), label: 'Focus keyword is in the description' },
      { ok: slug.includes(slugKeyword), label: 'Focus keyword is in the slug' },
      { ok: includesPhrase(text.slice(0, 1000), keyword), label: 'Focus keyword appears early in the body' },
    )
  } else {
    checks.push({ ok: false, label: 'Set a focus keyword to get keyword checks' })
  }

  if (doc?.canonicalUrl) {
    checks.push({
      ok: true,
      label: 'Cross-posted: search engines will credit the original URL, and this page is left out of the sitemap',
    })
  }
  if (seo?.noIndex) {
    checks.push({ ok: false, label: 'Hidden from search engines' })
  }

  return { title, description, slug, checks }
}

export function SeoInput(props) {
  const doc = useFormValue([])
  const { title, description, slug, checks } = runChecks(doc, props.value)
  const displayUrl = doc?.canonicalUrl || `${SITE_URL}/blog/${slug || 'your-post'}`
  const passed = checks.filter((c) => c.ok).length

  return (
    <Stack space={4}>
      <Card padding={4} radius={2} shadow={1}>
        <Stack space={3}>
          <Text size={1} muted>Search result preview</Text>
          <Text size={1} style={{ color: '#4d5156' }}>{displayUrl}</Text>
          <Text size={3} weight="medium" style={{ color: '#1a0dab' }}>
            {title.length > 60 ? `${title.slice(0, 57)}…` : title || 'Post title'}
          </Text>
          <Text size={1} style={{ color: '#4d5156' }}>
            {description.length > 160
              ? `${description.slice(0, 157)}…`
              : description || 'Add an excerpt or meta description to control this snippet.'}
          </Text>
        </Stack>
      </Card>

      <Card padding={3} radius={2} border>
        <Stack space={3}>
          <Flex align="center" gap={2}>
            <Text size={1} weight="semibold">SEO checks</Text>
            <Badge tone={passed === checks.length ? 'positive' : 'caution'}>
              {passed}/{checks.length}
            </Badge>
          </Flex>
          {checks.map((check) => (
            <Flex key={check.label} gap={2} align="flex-start">
              <Box>
                <Text size={1}>{check.ok ? '✅' : '⚠️'}</Text>
              </Box>
              <Text size={1}>{check.label}</Text>
            </Flex>
          ))}
        </Stack>
      </Card>

      {props.renderDefault(props)}
    </Stack>
  )
}
