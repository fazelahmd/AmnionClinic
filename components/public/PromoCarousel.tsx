import {
  CalendarBlank,
  WhatsappLogo,
} from '@phosphor-icons/react/dist/ssr'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Button } from '@/components/ui/Button'
import type { PublicPromo } from '@/lib/queries/public-promos'
import type { SectionContent } from '@/lib/public-content/defaults'
import { whatsappUrl } from '@/lib/utils'
import { PromoMarquee } from './PromoMarquee'
import { PromoPhotoSlider } from './PromoPhotoSlider'
import styles from '@/styles/components/PromoCarousel.module.css'

interface PromoCarouselProps {
  promos: PublicPromo[]
  waNumber: string
  header?: SectionContent
}

function formatEventDate(date: Date | null): string | null {
  if (!date) return null
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

interface PromoCardProps {
  promo: PublicPromo
  waNumber: string
  keyPrefix: string
  duplicate?: boolean
}

function PromoCard({ promo, waNumber, keyPrefix, duplicate }: PromoCardProps) {
  const eventLabel = formatEventDate(promo.eventDate)
  const href = whatsappUrl(waNumber, promo.waMessage)

  return (
    <article
      key={`${keyPrefix}-${promo.id}`}
      className={styles.card}
      role={duplicate ? undefined : 'listitem'}
      aria-hidden={duplicate ? true : undefined}
      aria-label={duplicate ? undefined : promo.title}
      tabIndex={duplicate ? -1 : 0}
    >
      <div className={styles.media}>
        <PromoPhotoSlider photos={promo.photos} alt={promo.title} interactive={!duplicate} />
      </div>

      <div className={styles.overlay} aria-hidden />

      <div className={styles.borderPanel}>
        <div className={styles.body}>
          <div className={styles.hoverHead}>
            {eventLabel ? (
              <span className={styles.eventChip}>
                <CalendarBlank weight="regular" />
                {eventLabel}
              </span>
            ) : null}

            <h3 className={styles.hoverTitle}>{promo.title}</h3>
          </div>

          <div className={styles.hoverBottom}>
            <p className={styles.caption}>{promo.caption}</p>

            <div className={styles.footer}>
              <Button
                href={href}
                variant="primary"
                size="sm"
                target="_blank"
                rel="noopener noreferrer"
                full
                tabIndex={duplicate ? -1 : undefined}
              >
                <WhatsappLogo weight="fill" />
                {promo.ctaLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.titleLayer} aria-hidden>
        <span className={styles.kicker}>{eventLabel ?? 'Promo Klinik'}</span>
        <h3 className={styles.title}>{promo.title}</h3>
      </div>
    </article>
  )
}

const DEFAULT_HEADER: SectionContent = {
  eyebrow: 'Promo & Pengumuman',
  titleLines: ['Kabar terbaru', 'dari klinik.'],
  desc: 'Acara, kelas, dan penawaran spesial — kartu berjalan otomatis, klik untuk berhenti dan daftar via WhatsApp.',
}

export function PromoCarousel({ promos, waNumber, header = DEFAULT_HEADER }: PromoCarouselProps) {
  if (promos.length === 0) return null

  return (
    <section className="section section-bleed" id="promo" aria-labelledby="promo-heading">
      <div className="container">
        <SectionHeader
          layout="between"
          eyebrow={header.eyebrow}
          title={<ContentTitle lines={header.titleLines} />}
          desc={header.desc}
        />
      </div>

      <PromoMarquee pxPerSec={28}>
        {promos.map((promo) => (
          <PromoCard
            key={`a-${promo.id}`}
            keyPrefix="a"
            promo={promo}
            waNumber={waNumber}
          />
        ))}
        {promos.map((promo) => (
          <PromoCard
            key={`b-${promo.id}`}
            keyPrefix="b"
            promo={promo}
            waNumber={waNumber}
            duplicate
          />
        ))}
      </PromoMarquee>
    </section>
  )
}
