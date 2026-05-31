import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SPEC_CONFIG } from '@/lib/data/doctor-spec'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicDoctorBySlug } from '@/lib/queries/public-doctors'
import { cn } from '@/lib/utils'
import pageStyles from '@/styles/components/PublicPage.module.css'
import cardStyles from '@/styles/components/DoctorCard.module.css'

export const revalidate = 300

const doctorHeroBackgroundBySpec: Record<string, { src: string; alt: string }> = {
  OBGYN: {
    src: '/images/room-view-2.webp',
    alt: 'Ruang konsultasi dokter Amnion Clinic dengan kursi dan perangkat USG',
  },
  LAKTASI_BIDAN: {
    src: '/images/bed-view-ambience.webp',
    alt: 'Ruang konsultasi ibu dan laktasi Amnion Clinic',
  },
  DOKTER_UMUM: {
    src: '/images/room-view-2.webp',
    alt: 'Ruang konsultasi dokter umum Amnion Clinic',
  },
  DOKTER_ANAK: {
    src: '/images/child-room-ambience.webp',
    alt: 'Area pemeriksaan anak Amnion Clinic dengan dekorasi ramah anak',
  },
  PSIKOLOG_TERAPIS: {
    src: '/images/child-lounge.webp',
    alt: 'Area lounge Amnion Clinic yang tenang untuk keluarga',
  },
  ESTETIKA_DERMATO: {
    src: '/images/operation-view.webp',
    alt: 'Ruang treatment estetika Amnion Clinic',
  },
  WELLNESS_NUTRISI: {
    src: '/images/nature-view-room.webp',
    alt: 'Ruang treatment wellness Amnion Clinic dengan pemandangan hijau',
  },
}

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
  const [content, doctor] = await Promise.all([
    getPublicContent(),
    getPublicDoctorBySlug(params.slug),
  ])
  if (!doctor) notFound()

  const dokter = content.dokter
  const bgClass = cardStyles[SPEC_CONFIG[doctor.specType].bgClass]
  const unoptimizedPhoto = doctor.photoUrl?.startsWith('http') ?? false
  const services = doctor.services ?? []

  return (
    <>
      <Hero
        background={doctorHeroBackgroundBySpec[doctor.specType] ?? {
          src: '/images/room-view-2.webp',
          alt: `Profil ${doctor.name}`,
        }}
        eyebrow={dokter.detailHeroEyebrow}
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
                    unoptimized={unoptimizedPhoto}
                  />
                </div>
              ) : (
                <span className={pageStyles.profilePhotoLabel}>FOTO DOKTER</span>
              )}
            </div>
            <div className={pageStyles.panel}>
              <SectionHeader
                eyebrow={dokter.detailProfileHeader.eyebrow}
                title={<ContentTitle lines={dokter.detailProfileHeader.titleLines} />}
                desc={dokter.detailProfileHeader.desc || doctor.role}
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
                            {dokter.detailServiceDesc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {doctor.schedules.length > 0 ? (
                  <div className={pageStyles.scheduleGrid}>
                    {doctor.schedules.map((schedule) => (
                      <div key={`${schedule.day}-${schedule.time}`} className={pageStyles.scheduleChip}>
                        <span className={pageStyles.scheduleDay}>{schedule.day}</span>
                        <span className={pageStyles.scheduleTime}>{schedule.time}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={pageStyles.listDesc}>
                    {dokter.detailNoScheduleText}
                  </p>
                )}

                <div className={pageStyles.ctaRow}>
                  <Button href={`/booking?dokter=${doctor.id}`} variant="primary" size="md">
                    <CalendarCheck weight="regular" />
                    {dokter.detailPrimaryLabel}
                  </Button>
                  <Button href="/dokter" variant="secondary" size="md">
                    {dokter.detailSecondaryLabel}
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
