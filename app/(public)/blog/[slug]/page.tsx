import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { getPublicArticleBySlug } from '@/lib/queries/public-articles'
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
  const article = await getPublicArticleBySlug(params.slug)
  if (!article) notFound()

  return (
    <>
      <Hero
        background={{ src: article.coverUrl, alt: article.coverAlt }}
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
                eyebrow="Butuh Arahan?"
                title={
                  <>
                    Konsultasikan
                    <br />
                    langsung.
                  </>
                }
                desc="Artikel membantu sebagai pengantar, tetapi keputusan klinis tetap perlu disesuaikan dengan kondisi pasien."
              />
              <div className={pageStyles.ctaRow}>
                <Button href="/booking" variant="primary" size="lg" full>
                  <CalendarCheck weight="regular" />
                  Buat Janji
                </Button>
                <Button href="/blog" variant="secondary" size="lg" full>
                  Artikel Lainnya
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
