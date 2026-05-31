import type { Metadata } from 'next'
import {
  CalendarCheck,
  Clock,
  EnvelopeSimple,
  InstagramLogo,
  MapPin,
  MapTrifold,
  Phone,
  WhatsappLogo,
} from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { Button } from '@/components/ui/Button'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicSettings } from '@/lib/queries/public-settings'
import { whatsappUrl } from '@/lib/utils'
import pageStyles from '@/styles/components/PublicPage.module.css'

export const metadata: Metadata = {
  title: 'Kontak',
  description:
    'Kontak Amnion Clinic di Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan. Hubungi via WhatsApp untuk booking appointment.',
}

export const revalidate = 300

function instagramHandle(url: string): string {
  if (!url) return ''
  try {
    const path = new URL(url).pathname.replace(/^\//, '').replace(/\/$/, '')
    return path ? `@${path}` : ''
  } catch {
    return ''
  }
}

export default async function KontakPage() {
  const [content, settings] = await Promise.all([
    getPublicContent(),
    getPublicSettings(),
  ])
  const kontak = content.kontak
  const waHref = whatsappUrl(
    settings.whatsappNumber,
    `Halo ${settings.clinicName}, saya ingin bertanya tentang jadwal dan layanan klinik.`,
  )
  const igHandle = instagramHandle(settings.instagramUrl)

  return (
    <>
      <Hero
        background={{
          src: kontak.hero.backgroundSrc,
          alt: kontak.hero.backgroundAlt,
        }}
        eyebrow={kontak.hero.eyebrow}
        title={<ContentTitle lines={kontak.hero.titleLines} accent={kontak.hero.accent} />}
        desc={`${settings.address}. ${kontak.hero.desc}`}
        primaryCta={{
          href: waHref,
          label: 'WhatsApp Klinik',
          icon: <WhatsappLogo weight="fill" />,
        }}
        secondaryCta={{
          href: '/booking',
          label: 'Isi Form Booking',
          icon: <CalendarCheck weight="regular" />,
        }}
        trust={[
          { value: '09–21', label: 'Senin–Jumat' },
          { value: '09–15', label: 'Sabtu–Minggu' },
          { value: 'WA', label: 'Booking utama' },
        ]}
      />

      <section className="section">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow={kontak.header.eyebrow}
            title={<ContentTitle lines={kontak.header.titleLines} />}
            desc={kontak.header.desc}
          />

          <div className={pageStyles.contactGrid}>
            {settings.mapsEmbedUrl ? (
              <div className={pageStyles.mapEmbedPanel}>
                <div className={pageStyles.mapEmbedFrame}>
                  <iframe
                    src={settings.mapsEmbedUrl}
                    title={`Peta lokasi ${settings.clinicName}`}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className={pageStyles.mapEmbedFoot}>
                  <p className={pageStyles.mapEmbedAddress}>{settings.address}</p>
                  <div className={pageStyles.ctaRow} style={{ marginTop: 0 }}>
                    {settings.mapsLink ? (
                      <Button
                        href={settings.mapsLink}
                        variant="primary"
                        size="md"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MapTrifold weight="regular" />
                        {kontak.mapButtonLabel}
                      </Button>
                    ) : null}
                    <Button href={waHref} variant="whatsapp" size="md" target="_blank" rel="noopener noreferrer">
                      <WhatsappLogo weight="fill" />
                      {kontak.whatsappButtonLabel}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={pageStyles.mapPanel}>
                <div>
                  <div className={pageStyles.mapTitle}>{settings.address}</div>
                  <p className={pageStyles.mapDesc}>
                    {kontak.mapFallbackDesc}
                  </p>
                  <div className={pageStyles.ctaRow}>
                    {settings.mapsLink ? (
                      <Button
                        href={settings.mapsLink}
                        variant="primary"
                        size="lg"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MapTrifold weight="regular" />
                        {kontak.mapButtonLabel}
                      </Button>
                    ) : null}
                    <Button href={waHref} variant="whatsapp" size="lg" target="_blank" rel="noopener noreferrer">
                      <WhatsappLogo weight="fill" />
                      {kontak.whatsappButtonLabel}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <div className={pageStyles.panel}>
              <div className={pageStyles.list}>
                <div className={pageStyles.listItem}>
                  <span className={pageStyles.listIcon}>
                    <MapPin weight="regular" />
                  </span>
                  <div>
                    <div className={pageStyles.listTitle}>{kontak.addressLabel}</div>
                    <div className={pageStyles.listDesc}>{settings.address}</div>
                  </div>
                </div>

                <div className={pageStyles.listItem}>
                  <span className={pageStyles.listIcon}>
                    <Phone weight="regular" />
                  </span>
                  <div>
                    <div className={pageStyles.listTitle}>{kontak.whatsappLabel}</div>
                    <div className={pageStyles.listDesc}>{settings.phoneNumber}</div>
                  </div>
                </div>

                <div className={pageStyles.listItem}>
                  <span className={pageStyles.listIcon}>
                    <Clock weight="regular" />
                  </span>
                  <div>
                    <div className={pageStyles.listTitle}>{kontak.hoursLabel}</div>
                    <div className={pageStyles.listDesc}>
                      {settings.hoursWeekday}. {settings.hoursWeekend}.
                    </div>
                  </div>
                </div>

                {igHandle ? (
                  <div className={pageStyles.listItem}>
                    <span className={pageStyles.listIcon}>
                      <InstagramLogo weight="regular" />
                    </span>
                    <div>
                      <div className={pageStyles.listTitle}>{kontak.instagramLabel}</div>
                      <div className={pageStyles.listDesc}>
                        <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                          {igHandle}
                        </a>
                      </div>
                    </div>
                  </div>
                ) : null}

                {settings.email ? (
                  <div className={pageStyles.listItem}>
                    <span className={pageStyles.listIcon}>
                      <EnvelopeSimple weight="regular" />
                    </span>
                    <div>
                      <div className={pageStyles.listTitle}>{kontak.emailLabel}</div>
                      <div className={pageStyles.listDesc}>
                        <a href={`mailto:${settings.email}`}>{settings.email}</a>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
