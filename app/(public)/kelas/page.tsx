import type { Metadata } from 'next'
import { ArrowRight, CalendarBlank, CalendarCheck, Clock, Users, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { ClassCard, ClassGrid } from '@/components/public/ClassCard'
import { ClassIcon } from '@/components/public/ClassIcon'
import { Button } from '@/components/ui/Button'
import { getPublicClasses, pickRecurring } from '@/lib/queries/public-classes'
import { whatsappUrl } from '@/lib/utils'
import stripStyles from '@/styles/components/RecurringStrip.module.css'

export const metadata: Metadata = {
  title: 'Kelas & Workshop',
  description:
    'Jadwal kelas mingguan dan workshop spesial Amnion Clinic — prenatal yoga, MPASI, newborn care, laktasi, hingga LIVE edukasi parenting.',
}

export const revalidate = 300

export default async function KelasPage() {
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320'
  const classes = await getPublicClasses()
  const recurringClasses = pickRecurring(classes)

  return (
    <>
      <Hero
        background={{
          src: '/images/yoga-class.webp',
          alt: 'Sesi prenatal yoga di Amnion Clinic',
        }}
        eyebrow="Kelas & Workshop"
        title={
          <>
            Belajar bareng,
            <br />
            tumbuh{' '}
            <span className="accent">bareng.</span>
          </>
        }
        desc="Kelas mingguan dan workshop untuk ibu hamil, ibu menyusui, dan orang tua baru."
        primaryCta={{
          href: `#kelas-aktif`,
          label: 'Lihat Kelas Aktif',
          icon: <ArrowRight weight="regular" />,
        }}
        secondaryCta={{
          href: whatsappUrl(
            waNumber,
            'Halo Amnion Clinic, saya ingin bertanya tentang kelas dan workshop yang tersedia.',
          ),
          label: 'Tanya via WhatsApp',
          icon: <WhatsappLogo weight="fill" />,
        }}
        trust={[
          { value: '120+', label: 'Sesi per tahun' },
          { value: '6', label: 'Tipe kelas reguler' },
          { value: 'Sabtu', label: 'Jadwal terpadat' },
        ]}
      />

      {/* Recurring weekly schedule strip */}
      <section className="section section-alt section-tight">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow="Jadwal Mingguan"
            title={
              <>
                Kelas rutin
                <br />
                setiap minggu.
              </>
            }
            desc="Kelas reguler yang berulang tiap minggu — daftar sekali, hadir kapan saja sesuai kebutuhan."
          />
          <div className={stripStyles.strip}>
            {recurringClasses.map((c) => (
              <div key={c.id} className={stripStyles.item}>
                <span className={stripStyles.label}>Reguler</span>
                <h3 className={stripStyles.title}>{c.title}</h3>
                <div className={stripStyles.meta}>
                  <span>
                    <CalendarBlank weight="regular" />
                    {c.scheduleDay}
                  </span>
                  <span>
                    <Clock weight="regular" />
                    {c.scheduleTime}
                  </span>
                  <span>
                    <Users weight="regular" />
                    {typeof c.quota === 'number' ? `${c.quota} slot` : c.quota}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All classes grid */}
      <section className="section" id="kelas-aktif">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow="Semua Kelas Aktif"
            title={
              <>
                Pilih kelas yang
                <br />
                paling kamu butuhkan.
              </>
            }
            desc="Klik Daftar untuk langsung mengirim pesan WhatsApp ke admin klinik — kami konfirmasi slot dan jadwal."
          />

          {classes.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                color: 'var(--ink3)',
                fontFamily: 'var(--f-body)',
                fontSize: 14,
                marginTop: 'var(--s6)',
              }}
            >
              Belum ada kelas aktif. Hubungi tim Amnion via WhatsApp untuk info terbaru.
            </p>
          ) : (
            <ClassGrid>
              {classes.map((c) => (
                <ClassCard
                  key={c.id}
                  {...c}
                  imageIcon={<ClassIcon name={c.imageIcon} />}
                />
              ))}
            </ClassGrid>
          )}
        </div>
      </section>

      {/* Dark CTA */}
      <section className="section section-dark section-tight">
        <div className="container" style={{ textAlign: 'center' }}>
          <SectionHeader
            ivory
            layout="center"
            eyebrow="Tidak menemukan kelas yang cocok?"
            title={
              <>
                Kami sering buka
                <br />
                kelas private.
              </>
            }
            desc="Workshop privat untuk grup kecil (3–5 orang) — pilih topik, tanggal, dan tempatnya. Hubungi tim Amnion untuk reservasi."
          />
          <div
            style={{
              display: 'flex',
              gap: 'var(--s3)',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginTop: 'var(--s5)',
            }}
          >
            <Button
              href={whatsappUrl(
                waNumber,
                'Halo Amnion Clinic, saya ingin menanyakan kelas private/grup kecil.',
              )}
              variant="ivory-solid"
              size="lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsappLogo weight="fill" />
              Hubungi via WhatsApp
            </Button>
            <Button href="/booking" variant="ivory" size="lg">
              <CalendarCheck weight="regular" />
              Booking Konsultasi
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
