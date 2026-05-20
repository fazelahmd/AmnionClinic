import type { Metadata } from 'next'
import Image from 'next/image'
import { ArrowRight, BookOpenText, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { getPublicArticles } from '@/lib/queries/public-articles'
import pageStyles from '@/styles/components/PublicPage.module.css'

export const metadata: Metadata = {
  title: 'Blog & Edukasi',
  description:
    'Artikel edukasi Amnion Clinic tentang kehamilan, anak, kelas, laktasi, beauty, dan wellness.',
}

export const revalidate = 300

function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export default async function BlogPage() {
  const articles = await getPublicArticles()

  return (
    <>
      <Hero
        background={{
          src: '/images/nature-view-room.webp',
          alt: 'Ruang konsultasi dengan pemandangan hijau Amnion Clinic',
        }}
        eyebrow="Blog & Edukasi"
        title={
          <>
            Baca dulu,
            <br />
            lalu konsultasi.
          </>
        }
        desc="Artikel ringan untuk memahami layanan, persiapan kunjungan, dan kelas yang tersedia."
        primaryCta={{
          href: '#artikel',
          label: 'Lihat Artikel',
          icon: <BookOpenText weight="regular" />,
        }}
        secondaryCta={{
          href: '/booking',
          label: 'Booking Konsultasi',
          icon: <CalendarCheck weight="regular" />,
        }}
        trust={[
          { value: String(articles.length), label: 'Artikel tersedia' },
          { value: '3', label: 'Pilar topik' },
          { value: 'WA', label: 'Tanya lanjutan' },
        ]}
      />

      <section className="section" id="artikel">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow="Artikel Terbaru"
            title={
              <>
                Edukasi singkat
                <br />
                untuk keluarga.
              </>
            }
            desc="Konten di sini bersifat edukatif dan tidak menggantikan konsultasi langsung dengan dokter atau tenaga kesehatan."
          />

          {articles.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                color: 'var(--ink3)',
                fontFamily: 'var(--f-body)',
                fontSize: 14,
                marginTop: 'var(--s6)',
              }}
            >
              Belum ada artikel yang dipublikasikan. Tunggu update terbaru ya.
            </p>
          ) : (
            <div className={pageStyles.articleGrid}>
              {articles.map((article) => (
                <article key={article.slug} className={pageStyles.articleCard}>
                  <div className={pageStyles.articleImage}>
                    <Image
                      src={article.coverUrl}
                      alt={article.coverAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                  <div className={pageStyles.articleBody}>
                    <div className={pageStyles.articleMeta}>
                      <Badge variant={article.tone}>{article.category}</Badge>
                      <span>{formatDate(article.publishedAt)}</span>
                      <span>{article.readTime}</span>
                    </div>
                    <h3 className={pageStyles.articleTitle}>{article.title}</h3>
                    <p className={pageStyles.articleDesc}>{article.excerpt}</p>
                    <div className={pageStyles.articleFooter}>
                      <Button href={`/blog/${article.slug}`} variant="secondary" size="sm">
                        Baca Artikel
                        <ArrowRight weight="regular" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
