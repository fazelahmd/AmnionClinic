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
import { SectionHeader } from '@/components/public/SectionHeader'
import { Button } from '@/components/ui/Button'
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
  const settings = await getPublicSettings()
  const waHref = whatsappUrl(
    settings.whatsappNumber,
    `Halo ${settings.clinicName}, saya ingin bertanya tentang jadwal dan layanan klinik.`,
  )
  const igHandle = instagramHandle(settings.instagramUrl)

  return (
    <>
      <Hero
        background={{
          src: '/images/hero-main.webp',
          alt: `Front desk ${settings.clinicName}`,
        }}
        eyebrow="Kontak Klinik"
        title={
          <>
            Datang sesuai
            <br />
            appointment.
          </>
        }
        desc={`${settings.address}. Kunjungan dikonfirmasi lebih dulu melalui WhatsApp.`}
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
            eyebrow="Hubungi Kami"
            title={
              <>
                Lokasi, jam,
                <br />
                dan kanal resmi.
              </>
            }
            desc="Untuk kunjungan pertama, hubungi WhatsApp lebih dulu agar tim kami bisa mengarahkan layanan dan jadwal yang sesuai."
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
                        Buka di Google Maps
                      </Button>
                    ) : null}
                    <Button href={waHref} variant="whatsapp" size="md" target="_blank" rel="noopener noreferrer">
                      <WhatsappLogo weight="fill" />
                      WhatsApp
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={pageStyles.mapPanel}>
                <div>
                  <div className={pageStyles.mapTitle}>{settings.address}</div>
                  <p className={pageStyles.mapDesc}>
                    Gunakan tombol peta untuk membuka navigasi langsung di perangkat Anda.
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
                        Buka Peta
                      </Button>
                    ) : null}
                    <Button href={waHref} variant="whatsapp" size="lg" target="_blank" rel="noopener noreferrer">
                      <WhatsappLogo weight="fill" />
                      WhatsApp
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
                    <div className={pageStyles.listTitle}>Alamat</div>
                    <div className={pageStyles.listDesc}>{settings.address}</div>
                  </div>
                </div>

                <div className={pageStyles.listItem}>
                  <span className={pageStyles.listIcon}>
                    <Phone weight="regular" />
                  </span>
                  <div>
                    <div className={pageStyles.listTitle}>WhatsApp</div>
                    <div className={pageStyles.listDesc}>{settings.phoneNumber}</div>
                  </div>
                </div>

                <div className={pageStyles.listItem}>
                  <span className={pageStyles.listIcon}>
                    <Clock weight="regular" />
                  </span>
                  <div>
                    <div className={pageStyles.listTitle}>Jam Operasional</div>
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
                      <div className={pageStyles.listTitle}>Instagram</div>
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
                      <div className={pageStyles.listTitle}>Email</div>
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
