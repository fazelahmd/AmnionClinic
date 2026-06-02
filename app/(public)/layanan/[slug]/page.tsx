import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { ServiceFacility } from '@/components/public/ServiceFacility'
import { SubServiceCard, SubServiceGrid } from '@/components/public/SubServiceCard'
import { CtaBanner } from '@/components/public/CtaBanner'
import { Button } from '@/components/ui/Button'
import { SERVICES, type ServiceSlug } from '@/lib/data/services'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicServiceBySlug } from '@/lib/queries/public-services'
import pageStyles from '@/styles/components/PublicPage.module.css'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const staticService = SERVICES[params.slug as ServiceSlug]
  const dbService = await getPublicServiceBySlug(params.slug)
  if (!staticService && !dbService) return {}

  const title = dbService?.title ?? staticService?.shortName ?? ''
  const description = dbService?.description ?? staticService?.heroDesc ?? ''
  return {
    title: title ? `${title} — Layanan Pilar` : undefined,
    description,
  }
}

const dbHeroBackgroundByPilar: Record<string, { src: string; alt: string }> = {
  KEHAMILAN: {
    src: '/images/Ruang-Obgyn.webp',
    alt: 'Ruang obgyn Amnion Clinic dengan perangkat USG dan sofa pendamping',
  },
  ANAK: {
    src: '/images/child-room-full-view.webp',
    alt: 'Ruang pemeriksaan anak Amnion Clinic dengan dekorasi ramah anak',
  },
  BEAUTY_WELLNESS: {
    src: '/images/nature-view-ambience.webp',
    alt: 'Ruang treatment Amnion Clinic dengan pemandangan hijau',
  },
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const [content, dbService] = await Promise.all([
    getPublicContent(),
    getPublicServiceBySlug(params.slug),
  ])
  const staticService = SERVICES[params.slug as ServiceSlug]
  if (!staticService && !dbService) notFound()

  // Static service untuk struktur (hero hero title, sub-services, facility).
  // DB service untuk override description + render content HTML.
  const service = staticService
  const editableService = service ? content.services[service.slug] : null
  const overrideDescription = dbService?.description || editableService?.hero.desc || service?.heroDesc
  const staticHeroBackground = service
    ? {
        src: dbService?.heroImageUrl ?? editableService?.hero.backgroundSrc ?? service.heroBackground.src,
        alt: dbService?.heroImageAlt ?? editableService?.hero.backgroundAlt ?? service.heroBackground.alt,
      }
    : null
  const staticFacilityImage = service
    ? {
        src: dbService?.facilityImageUrl ?? editableService?.facility.imageSrc ?? service.facilityImage.src,
        alt: dbService?.facilityImageAlt ?? editableService?.facility.imageAlt ?? service.facilityImage.alt,
      }
    : null
  const dbHeroBackground = dbService
    ? {
        src:
          dbService.heroImageUrl ??
          dbHeroBackgroundByPilar[dbService.pilar]?.src ??
          '/images/lounge-view.webp',
        alt:
          dbService.heroImageAlt ??
          dbHeroBackgroundByPilar[dbService.pilar]?.alt ??
          dbService.title,
      }
    : null

  return (
    <>
      {service ? (
        <Hero
          background={staticHeroBackground ?? service.heroBackground}
          eyebrow={editableService?.hero.eyebrow ?? service.heroEyebrow}
          title={
            <ContentTitle
              lines={editableService?.hero.titleLines ?? service.heroTitle.lines}
              accent={editableService?.hero.accent ?? service.heroTitle.accent}
            />
          }
          desc={overrideDescription ?? service.heroDesc}
          primaryCta={{
            href: '#booking',
            label: 'Jadwalkan Konsultasi',
            icon: <CalendarCheck weight="regular" />,
          }}
          secondaryCta={{
            href: '#detail',
            label: 'Lihat Sub-layanan',
          }}
          trust={editableService?.heroTrust ?? service.heroTrust}
        />
      ) : dbService ? (
        // Layanan baru di DB tanpa static struct — render hero minimal
        <Hero
          background={dbHeroBackground ?? { src: '/images/lounge-view.webp', alt: dbService.title }}
          eyebrow={dbService.title}
          title={<>{dbService.title}</>}
          desc={dbService.description}
          primaryCta={{
            href: '#booking',
            label: 'Jadwalkan Konsultasi',
            icon: <CalendarCheck weight="regular" />,
          }}
        />
      ) : null}

      {service ? (
        <>
          {/* Sub-services grid */}
          <section className="section" id="detail">
            <div className="container">
              <SectionHeader
                layout="center"
                eyebrow={editableService?.detail.eyebrow ?? service.detailEyebrow}
                title={<ContentTitle lines={editableService?.detail.titleLines ?? service.detailTitle.lines} />}
                desc={overrideDescription ?? editableService?.detail.desc ?? service.detailDesc}
              />

              <SubServiceGrid>
                {(editableService?.subServices ?? service.subServices).map((sub) => (
                  <SubServiceCard
                    key={sub.title}
                    title={sub.title}
                    description={sub.description}
                    imageSrc={'imageSrc' in sub ? sub.imageSrc : undefined}
                    imageAlt={'imageAlt' in sub ? sub.imageAlt : sub.title}
                    tone={service.tone}
                  />
                ))}
              </SubServiceGrid>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginTop: 'var(--s10)',
                }}
              >
                <Button href="/dokter" variant="secondary" size="lg">
                  Lihat Dokter di Pilar Ini
                </Button>
              </div>
            </div>
          </section>
        </>
      ) : null}

      {/* Editable content dari admin — render kalau ada */}
      {dbService?.content ? (
        <section className="section section-alt">
          <div className="container">
            <SectionHeader
              layout="center"
              eyebrow="Tentang Layanan"
              title={<>{dbService.title}</>}
              desc=""
            />
            <div
              className={pageStyles.prose}
              style={{ maxWidth: 760, margin: '0 auto' }}
              dangerouslySetInnerHTML={{ __html: dbService.content }}
            />
          </div>
        </section>
      ) : null}

      {/* Facility / ambience — hanya dari static struct */}
      {service ? (
        <section className={`section ${dbService?.content ? '' : 'section-alt'}`}>
          <div className="container">
            <ServiceFacility
              eyebrow={editableService?.facility.eyebrow ?? service.facilityEyebrow}
              title={{ lines: editableService?.facility.titleLines ?? service.facilityTitle.lines }}
              desc={editableService?.facility.desc ?? service.facilityDesc}
              image={staticFacilityImage ?? service.facilityImage}
              features={editableService?.facility.features ?? service.facilityFeatures}
              tone={service.tone}
            />
          </div>
        </section>
      ) : null}

      <CtaBanner content={content.global.ctaBanner} />
    </>
  )
}
