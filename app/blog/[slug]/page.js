import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { postCanonical, hostLabel } from '@/lib/seo'
import { client, postQuery, postSlugsQuery, urlFor, throwIfConfigured } from '@/lib/sanity'
import { PortableText } from '@portabletext/react'
import { PageTransition } from '../../page-transition'
import { ViewTransition } from 'react'

/* Content comes from Sanity. Without this the page is frozen at build time and a
   publish in the Studio never reaches visitors until the next deploy. Regenerate
   in the background at most every five minutes. */
export const revalidate = 300

const baseUrl = 'https://appweave.tech'

async function getPost(slug) {
  try {
    const post = await client.fetch(postQuery, { slug })
    return post
  } catch (error) {
    console.error('Error fetching post:', error)
    throwIfConfigured(error)
    return null
  }
}

export async function generateStaticParams() {
  try {
    const slugs = await client.fetch(postSlugsQuery)
    return slugs.map((item) => ({ slug: item.slug }))
  } catch (error) {
    return []
  }
}

/* Every field in post.seo is an optional override; the fallbacks are the post's
   own title, excerpt and cover so an author who ignores the SEO tab still ships
   complete metadata. */
function seoFields(post) {
  const seo = post.seo || {}
  const title = seo.metaTitle || post.title
  /* Falling back to '' shipped an empty meta description, which is worse than
     omitting the tag: Google reads it as a deliberate blank rather than picking
     a snippet from the body. undefined omits the tag entirely. */
  const description = seo.metaDescription || post.excerpt || undefined
  const shareImage = seo.ogImage?.asset ? seo.ogImage : post.mainImage
  const ogImage = shareImage ? urlFor(shareImage).width(1200).height(630).url() : undefined
  const ogAlt = shareImage?.alt || post.title
  const keywords = [seo.focusKeyword, ...(seo.keywords || [])].filter(Boolean)
  return { title, description, ogImage, ogAlt, keywords, noIndex: seo.noIndex === true }
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const post = await getPost(slug)
  
  if (!post) {
    return { title: 'Post Not Found', robots: { index: false, follow: true } }
  }

  const { title, description, ogImage, ogAlt, keywords, noIndex } = seoFields(post)
  const canonical = postCanonical(post, slug)

  return {
    title,
    description,
    ...(keywords.length > 0 && { keywords }),
    authors: post.author?.name
      ? [{ name: post.author.name, ...(post.author.personalBlogUrl && { url: post.author.personalBlogUrl }) }]
      : undefined,
    openGraph: {
      title,
      description,
      /* og:url follows the canonical so shares of a cross-posted article
         consolidate on the author's original, as search does. */
      url: canonical.url,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      authors: post.author?.name ? [post.author.name] : undefined,
      tags: post.categories?.filter(Boolean),
      ...(ogImage && { images: [{ url: ogImage, width: 1200, height: 630, alt: ogAlt }] }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImage && { images: [ogImage] }),
    },
    alternates: {
      canonical: canonical.url,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  }
}

function formatDate(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const portableTextComponents = {
  types: {
    image: ({ value }) => {
      if (!value?.asset?._ref) return null
      return (
        <Image
          src={urlFor(value).width(800).url()}
          alt={value.alt || 'Blog image'}
          width={800}
          height={450}
          style={{ width: '100%', height: 'auto' }}
        />
      )
    },
    code: ({ value }) => {
      if (!value?.code) return null
      const language = value.language || 'text'
      const filename = value.filename
      
      return (
        <div className="code-block">
          {filename && (
            <div className="code-filename">{filename}</div>
          )}
          <pre className={`language-${language}`}>
            <code className={`language-${language}`}>{value.code}</code>
          </pre>
        </div>
      )
    },
  },
  marks: {
    link: ({ children, value }) => (
      <a href={value.href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  },
  block: {
    h2: ({ children }) => <h2>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
}

export default async function PostPage({ params }) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  const { description, ogImage, keywords } = seoFields(post)
  const canonical = postCanonical(post, slug)
  const author = post.author
  const authorProfiles = [
    author?.personalBlogUrl,
    author?.social?.x,
    author?.social?.linkedin,
    author?.social?.github,
  ].filter(Boolean)
  const publisherLabel = post.originalPublisher || hostLabel(canonical.url)

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": description,
    "image": ogImage,
    "datePublished": post.publishedAt,
    "dateModified": post._updatedAt || post.publishedAt,
    ...(keywords.length > 0 && { "keywords": keywords.join(', ') }),
    "author": author?.name
      ? {
          "@type": "Person",
          "name": author.name,
          ...(author.personalBlogUrl && { "url": author.personalBlogUrl }),
          ...(authorProfiles.length > 0 && { "sameAs": authorProfiles }),
        }
      : { "@type": "Organization", "name": 'AppWeave Labs', "url": baseUrl },
    "publisher": {
      "@type": "Organization",
      "name": "AppWeave Labs",
      "logo": { "@type": "ImageObject", "url": `${baseUrl}/logo-dark.svg` },
    },
    "mainEntityOfPage": canonical.url,
    /* For a cross-post, the original is the work this copy is based on. */
    ...(canonical.isExternal && { "isBasedOn": canonical.url }),
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": baseUrl },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${baseUrl}/blog` },
      { "@type": "ListItem", "position": 3, "name": post.title, "item": `${baseUrl}/blog/${slug}` },
    ],
  }

  return (
    <PageTransition>
  <main id="main" className="post-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, '\\u003c') }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') }} />
        <div className="post-container">
          <Link href="/blog" className="back-link" transitionTypes={['nav-back']}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Back to blog
          </Link>

          <article>
            <header className="post-header">
              <div className="post-meta">
                {post.categories?.[0] && (
                  <span className="post-category">{post.categories[0]}</span>
                )}
                <span className="post-date">{formatDate(post.publishedAt)}</span>
              </div>
              <h1 className="post-title">{post.title}</h1>
              {post.excerpt && (
                <p className="post-excerpt">{post.excerpt}</p>
              )}
              {canonical.isExternal && (
                <p className="post-original">
                  Originally published on{' '}
                  <a href={canonical.url} rel="noopener">
                    {publisherLabel}
                  </a>
                </p>
              )}
            </header>

            {post.mainImage && (
              <ViewTransition name={`post-cover-${slug}`} share="morph" default="none">
                <Image
                  src={urlFor(post.mainImage).width(1600).height(800).url()}
                  alt={post.mainImage.alt || post.title || 'Blog post image'}
                  width={1600}
                  height={800}
                  className="post-hero-image"
                  priority
                />
              </ViewTransition>
            )}

            <div className="post-content">
              {post.body && (
                <PortableText value={post.body} components={portableTextComponents} />
              )}
            </div>

            {post.author && (
              <div className="post-author">
                {post.author.image && (
                  <Image
                    src={urlFor(post.author.image).width(96).height(96).url()}
                    alt={post.author.name || 'Author'}
                    width={48}
                    height={48}
                    className="post-author-image"
                  />
                )}
                <div>
                  <div className="post-author-name">{post.author.name}</div>
                  <div className="post-author-label">{post.author.role || 'Author'}</div>
                  {post.author.bio && <p className="post-author-bio">{post.author.bio}</p>}
                  {post.author.personalBlogUrl && (
                    <a className="post-author-link" href={post.author.personalBlogUrl} rel="author noopener">
                      Read more on {hostLabel(post.author.personalBlogUrl)}
                    </a>
                  )}
                </div>
              </div>
            )}
          </article>
        </div>
      </main>
    </PageTransition>
  )
}
