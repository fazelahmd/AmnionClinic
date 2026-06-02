import Link from 'next/link'
import Image from 'next/image'
import {
  MapPin,
  Phone,
  Clock,
  EnvelopeSimple,
  InstagramLogo,
  WhatsappLogo,
  FacebookLogo,
} from '@phosphor-icons/react/dist/ssr'
import { WavyDivider } from '@/components/public/WavyDivider'
import { SERVICE_NAV_LINKS, SITE_NAV_LINKS } from '@/lib/navigation'
import styles from '@/styles/components/Footer.module.css'

interface NavLink {
  href: string
  label: string
}

interface FooterProps {
  clinicName: string
  address: string
  whatsappNumber: string
  phoneDisplay: string
  email: string
  instagramUrl: string
  hoursWeekday: string
  hoursWeekend: string
  brandDesc?: string
  servicesTitle?: string
  navigationTitle?: string
  contactTitle?: string
  privacyLabel?: string
  termsLabel?: string
  facebookUrl?: string
  serviceNavLinks?: NavLink[]
  siteNavLinks?: NavLink[]
}

export function Footer({
  clinicName,
  address,
  whatsappNumber,
  phoneDisplay,
  email,
  instagramUrl,
  hoursWeekday,
  hoursWeekend,
  brandDesc = 'Klinik premium untuk kehamilan, anak, beauty & wellness di Bintaro Sektor 9. Hangat seperti rumah, profesional seperti rumah sakit.',
  servicesTitle = 'Layanan',
  navigationTitle = 'Navigasi',
  contactTitle = 'Hubungi Kami',
  privacyLabel = 'Kebijakan Privasi',
  termsLabel = 'Syarat & Ketentuan',
  facebookUrl = 'https://facebook.com/amnion.clinic',
  serviceNavLinks = [...SERVICE_NAV_LINKS],
  siteNavLinks = [...SITE_NAV_LINKS],
}: FooterProps) {
  return (
    <footer className={styles.footer}>
      <WavyDivider position="top" color="var(--forest)" attached flip />

      <div className="container">
        <div className={styles.top}>
          <div className={styles.brand}>
            <Image
              src="/images/amnion-logo.webp"
              alt={clinicName}
              width={220}
              height={60}
              className={styles.logoImg}
            />
            <p className={styles.brandDesc}>{brandDesc}</p>
            <div className={styles.social}>
              {instagramUrl ? (
                <Link
                  href={instagramUrl}
                  aria-label={`Instagram ${clinicName}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <InstagramLogo weight="regular" />
                </Link>
              ) : null}
              <Link
                href={`https://wa.me/${whatsappNumber}`}
                aria-label={`WhatsApp ${clinicName}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappLogo weight="regular" />
              </Link>
              {facebookUrl ? (
                <Link
                  href={facebookUrl}
                  aria-label={`Facebook ${clinicName}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FacebookLogo weight="regular" />
                </Link>
              ) : null}
            </div>
          </div>

          <div className={styles.col}>
            <h5>{servicesTitle}</h5>
            <ul>
              {serviceNavLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h5>{navigationTitle}</h5>
            <ul>
              {siteNavLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h5>{contactTitle}</h5>
            <div className={styles.contactList}>
              <div className={styles.contactRow}>
                <MapPin weight="regular" />
                <span>{address}</span>
              </div>
              <div className={styles.contactRow}>
                <Phone weight="regular" />
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                  {phoneDisplay}
                </a>
              </div>
              {email ? (
                <div className={styles.contactRow}>
                  <EnvelopeSimple weight="regular" />
                  <a href={`mailto:${email}`}>{email}</a>
                </div>
              ) : null}
              <div className={styles.contactRow}>
                <Clock weight="regular" />
                <span>
                  {hoursWeekday}
                  <br />
                  {hoursWeekend}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} {clinicName}. Semua hak dilindungi.</span>
          <div className={styles.bottomLinks}>
            <Link href="/kebijakan-privasi">{privacyLabel}</Link>
            <Link href="/syarat-ketentuan">{termsLabel}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
