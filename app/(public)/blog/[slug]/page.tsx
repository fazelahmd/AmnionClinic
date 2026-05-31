import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { getPublicArticleBySlug } from '@/lib/queries/public-articles'
import { getPublicContent } from '@/lib/queries/public-content'
import styles from '@/styles/components/Blog.module.css'
import pageStyles from '@/styles/components/PublicPage.module.css'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const article = await getPublicArticleBySlug(params.slug)
  if (!article) return {}

  return {
    title: article.title,
    description: article.excerpt,
  }
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export default async function BlogDetailPage({ params }: { params: { slug: string } }) {
  const [content, article] = await Promise.all([
    getPublicContent(),
    getPublicArticleBySlug(params.slug),
  ])
  if (!article) notFound()
  const blog = content.blog

  return (
    <>
      <Hero
        background={{
          src: blog.detailBackgroundSrc,
          alt: blog.detailBackgroundAlt,
        }}
        eyebrow={article.category}
        title={<>{article.title}</>}
        desc={article.excerpt}
        primaryCta={{
          href: '/booking',
          label: 'Booking Konsultasi',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '/blog',
          label: 'Kembali ke Blog',
          icon: <ArrowLeft weight="regular" />,
        }}
        trust={[
          { value: article.category, label: 'Kategori' },
          { value: formatDate(article.publishedAt), label: 'Dipublikasikan' },
          { value: article.readTime, label: 'Waktu baca' },
        ]}
      />

      <section className="section">
        <div className="container">
          <div className={pageStyles.contentGrid}>
            <article className={pageStyles.panel}>
              <div className={pageStyles.stack}>
                <div className={pageStyles.articleMeta}>
                  <Badge variant={article.tone}>{article.category}</Badge>
                  <span>{formatDate(article.publishedAt)}</span>
                  <span>{article.readTime}</span>
                </div>
                <div
                  className={pageStyles.prose}
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />
              </div>
            </article>

            <aside className={pageStyles.panel}>
              <SectionHeader
                className={styles.detailAsideHeader}
                eyebrow={blog.detailAsideHeader.eyebrow}
                title={<ContentTitle lines={blog.detailAsideHeader.titleLines} />}
                desc={blog.detailAsideHeader.desc}
              />
              <div className={pageStyles.ctaRow}>
                <Button href="/booking" variant="primary" size="md" full>
                  <CalendarCheck weight="regular" />
                  {blog.detailPrimaryLabel}
                </Button>
                <Button href="/blog" variant="secondary" size="md" full>
                  {blog.detailSecondaryLabel}
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
