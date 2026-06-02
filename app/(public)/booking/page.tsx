import type { Metadata } from 'next'
import { CalendarCheck, Clock, Phone, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { BookingForm } from '@/components/public/BookingForm'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicServices } from '@/lib/queries/public-services'
import { whatsappUrl } from '@/lib/utils'
import styles from '@/styles/components/Booking.module.css'

export const metadata: Metadata = {
  title: 'Booking Appointment',
  description:
    'Buat janji kunjungan ke Amnion Clinic. Isi form singkat dan tim klinik akan menghubungi via WhatsApp dalam 1x24 jam.',
}

interface BookingPageProps {
  searchParams?: {
    dokter?: string | string[]
  }
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320'
  const doctorId = firstParam(searchParams?.dokter)
  const [content, activeServices] = await Promise.all([
    getPublicContent(),
    getPublicServices(),
  ])
  const booking = content.booking
  const bookingServices =
    activeServices.length > 0
      ? [
          ...activeServices.map((service) => ({
            value: service.slug,
            label: service.title,
          })),
          ...(activeServices.some((service) => service.slug === 'kelas')
            ? []
            : [{ value: 'kelas', label: 'Kelas / Workshop' }]),
        ]
      : undefined

  return (
    <>
      <Hero
        background={{
          src: booking.hero.backgroundSrc,
          alt: booking.hero.backgroundAlt,
        }}
        eyebrow={booking.hero.eyebrow}
        title={<ContentTitle lines={booking.hero.titleLines} accent={booking.hero.accent} />}
        desc={booking.hero.desc}
        primaryCta={{
          href: '#booking',
          label: 'Isi Form Booking',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: whatsappUrl(
            waNumber,
            'Halo Amnion Clinic, saya ingin membuat janji konsultasi.',
          ),
          label: 'WhatsApp Klinik',
          icon: <WhatsappLogo weight="fill" />,
        }}
        trust={[
          { value: '1x24', label: 'Jam konfirmasi' },
          { value: '09–21', label: 'Weekday appointment' },
          { value: 'WA', label: 'Konfirmasi via WhatsApp' },
        ]}
      />

      <section className="section section-alt">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow={booking.flowHeader.eyebrow}
            title={<ContentTitle lines={booking.flowHeader.titleLines} />}
            desc={booking.flowHeader.desc}
          />

          <div className={styles.stepGrid}>
            <div className={styles.stepItem}>
              <span className={styles.stepIcon}>
                <CalendarCheck weight="regular" />
              </span>
              <div>
                <div className={styles.stepTitle}>{booking.steps[0]?.title}</div>
                <div className={styles.stepDesc}>{booking.steps[0]?.desc}</div>
              </div>
            </div>
            <div className={styles.stepItem}>
              <span className={styles.stepIcon}>
                <Phone weight="regular" />
              </span>
              <div>
                <div className={styles.stepTitle}>{booking.steps[1]?.title}</div>
                <div className={styles.stepDesc}>{booking.steps[1]?.desc}</div>
              </div>
            </div>
            <div className={styles.stepItem}>
              <span className={styles.stepIcon}>
                <Clock weight="regular" />
              </span>
              <div>
                <div className={styles.stepTitle}>{booking.steps[2]?.title}</div>
                <div className={styles.stepDesc}>{booking.steps[2]?.desc}</div>
              </div>
            </div>
            <div className={styles.stepItem}>
              <span className={styles.stepIcon}>
                <WhatsappLogo weight="regular" />
              </span>
              <div>
                <div className={styles.stepTitle}>{booking.steps[3]?.title}</div>
                <div className={styles.stepDesc}>{booking.steps[3]?.desc}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BookingForm services={bookingServices} doctorId={doctorId} />
    </>
  )
}
