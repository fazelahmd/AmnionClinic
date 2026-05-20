import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
import { getPublicDoctorBySlug } from '@/lib/queries/public-doctors'
import { cn } from '@/lib/utils'
import pageStyles from '@/styles/components/PublicPage.module.css'
import cardStyles from '@/styles/components/DoctorCard.module.css'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const doctor = await getPublicDoctorBySlug(params.slug)
  if (!doctor) return {}

  return {
    title: `${doctor.name} — Dokter & Terapis`,
    description: doctor.bio,
  }
}

export default async function DoctorDetailPage({ params }: { params: { slug: string } }) {
  const doctor = await getPublicDoctorBySlug(params.slug)
  if (!doctor) notFound()

  const bgClass = cardStyles[SPEC_CONFIG[doctor.specType].bgClass]
  const services = doctor.services ?? []

  return (
    <>
      <Hero
        background={{
          src: doctor.tone === 'sage' ? '/images/child-lounge.webp' : '/images/bed-view.webp',
          alt: `Profil ${doctor.name}`,
        }}
        eyebrow="Profil Dokter"
        title={
          <>
            {doctor.name}
            <br />
            <span className="accent">{doctor.badge}</span>
          </>
        }
        desc={doctor.bio}
        primaryCta={{
          href: `/booking?dokter=${doctor.id}`,
          label: 'Buat Janji',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '/dokter',
          label: 'Kembali ke Dokter',
          icon: <ArrowLeft weight="regular" />,
        }}
        trust={doctor.schedules.map((schedule) => ({
          value: schedule.day,
          label: schedule.time,
        }))}
      />

      <section className="section">
        <div className="container">
          <div className={pageStyles.profileHero}>
            <div className={cn(pageStyles.profilePhoto, bgClass)}>
              {doctor.photoUrl ? (
                <div className={cardStyles.portraitFrame}>
                  <Image
                    src={doctor.photoUrl}
                    alt={`Foto ${doctor.name}`}
                    fill
                    sizes="(max-width: 720px) 100vw, 420px"
                    className={cardStyles.portrait}
                    priority
                  />
                </div>
              ) : (
                <span className={pageStyles.profilePhotoLabel}>FOTO DOKTER</span>
              )}
            </div>
            <div className={pageStyles.panel}>
              <SectionHeader
                eyebrow="Detail Profil"
                title={
                  <>
                    Fokus layanan
                    <br />
                    dan jadwal praktik.
                  </>
                }
                desc={doctor.role}
              />

              <div className={pageStyles.stack}>
                <div className={pageStyles.compactStack}>
                  <Badge variant={doctor.tone}>{doctor.badge}</Badge>
                  <p className={pageStyles.prose}>{doctor.bio}</p>
                </div>

                {services.length > 0 ? (
                  <div className={pageStyles.list}>
                    {services.map((service) => (
                      <div key={service} className={pageStyles.listItem}>
                        <span className={pageStyles.listIcon}>
                          <CalendarCheck weight="regular" />
                        </span>
                        <div>
                          <div className={pageStyles.listTitle}>{service}</div>
                          <div className={pageStyles.listDesc}>
                            Dapat dipilih saat booking atau dikonfirmasi melalui admin klinik.
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className={pageStyles.scheduleGrid}>
                  {doctor.schedules.map((schedule) => (
                    <div key={`${schedule.day}-${schedule.time}`} className={pageStyles.scheduleChip}>
                      <span className={pageStyles.scheduleDay}>{schedule.day}</span>
                      <span className={pageStyles.scheduleTime}>{schedule.time}</span>
                    </div>
                  ))}
                </div>

                <div className={pageStyles.ctaRow}>
                  <Button href={`/booking?dokter=${doctor.id}`} variant="primary" size="lg">
                    <CalendarCheck weight="regular" />
                    Buat Janji
                  </Button>
                  <Button href="/dokter" variant="secondary" size="lg">
                    Semua Dokter
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
