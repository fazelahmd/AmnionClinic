import {
  CalendarBlank,
  Megaphone,
  WhatsappLogo,
} from '@phosphor-icons/react/dist/ssr'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Button } from '@/components/ui/Button'
import { whatsappUrl } from '@/lib/utils'
import type { PublicPromo } from '@/lib/queries/public-promos'
import { PromoMarquee } from './PromoMarquee'
import { PromoPhotoSlider } from './PromoPhotoSlider'
import styles from '@/styles/components/PromoCarousel.module.css'

interface PromoCarouselProps {
  promos: PublicPromo[]
  waNumber: string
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
    >
      <div className={styles.photoWrap}>
        <PromoPhotoSlider photos={promo.photos} alt={promo.title} />
        <div className={styles.photoBadge} aria-hidden>
          <Megaphone weight="regular" />
          Promo
        </div>
      </div>

      <div className={styles.body}>
        {eventLabel ? (
          <span className={styles.eventChip}>
            <CalendarBlank weight="regular" />
            {eventLabel}
          </span>
        ) : null}

        <h3 className={styles.title}>{promo.title}</h3>
        <p className={styles.caption}>{promo.caption}</p>

        <div className={styles.footer}>
          <Button
            href={href}
            variant="whatsapp"
            size="md"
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
    </article>
  )
}

export function PromoCarousel({ promos, waNumber }: PromoCarouselProps) {
  if (promos.length === 0) return null

  return (
    <section className="section" id="promo" aria-labelledby="promo-heading">
      <div className="container">
        <SectionHeader
          layout="between"
          eyebrow="Promo & Pengumuman"
          title={
            <>
              Kabar terbaru
              <br />
              dari klinik.
            </>
          }
          desc="Acara, kelas, dan penawaran spesial — kartu berjalan otomatis, klik untuk berhenti dan daftar via WhatsApp."
        />
      </div>

      <PromoMarquee>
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
