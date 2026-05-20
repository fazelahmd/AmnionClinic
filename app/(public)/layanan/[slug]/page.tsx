import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { ServiceFacility } from '@/components/public/ServiceFacility'
import { SubServiceCard, SubServiceGrid } from '@/components/public/SubServiceCard'
import { BookingForm } from '@/components/public/BookingForm'
import { Button } from '@/components/ui/Button'
import { SERVICES, type ServiceSlug } from '@/lib/data/services'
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

const accentColor: Record<string, string> = {
  rose: 'var(--rose-d)',
  sage: 'var(--sage-d)',
  champagne: 'var(--champagne-d)',
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const staticService = SERVICES[params.slug as ServiceSlug]
  const dbService = await getPublicServiceBySlug(params.slug)
  if (!staticService && !dbService) notFound()

  // Static service untuk struktur (hero hero title, sub-services, facility).
  // DB service untuk override description + render content HTML.
  const service = staticService
  const overrideDescription = dbService?.description || service?.heroDesc

  return (
    <>
      {service ? (
        <Hero
          background={service.heroBackground}
          eyebrow={service.heroEyebrow}
          title={
            <>
              {service.heroTitle.lines.map((line, i) => (
                <span key={i}>
                  {line}
                  <br />
                </span>
              ))}
              <span style={{ color: accentColor[service.tone] }}>{service.heroTitle.accent}</span>
            </>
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
            icon: <ArrowRight weight="regular" />,
          }}
          trust={service.heroTrust}
        />
      ) : dbService ? (
        // Layanan baru di DB tanpa static struct — render hero minimal
        <Hero
          background={{
            src: '/images/nature-view-room.webp',
            alt: dbService.title,
          }}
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
                eyebrow={service.detailEyebrow}
                title={
                  <>
                    {service.detailTitle.lines.map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < service.detailTitle.lines.length - 1 && <br />}
                      </span>
                    ))}
                  </>
                }
                desc={overrideDescription ?? service.detailDesc}
              />

              <SubServiceGrid>
                {service.subServices.map((sub) => (
                  <SubServiceCard
                    key={sub.title}
                    title={sub.title}
                    description={sub.description}
                    icon={sub.icon}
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
                  <ArrowRight weight="regular" />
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
              eyebrow={service.facilityEyebrow}
              title={service.facilityTitle}
              desc={service.facilityDesc}
              image={service.facilityImage}
              features={service.facilityFeatures}
              tone={service.tone}
            />
          </div>
        </section>
      ) : null}

      <BookingForm />
    </>
  )
}
