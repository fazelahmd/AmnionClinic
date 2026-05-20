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
import styles from '@/styles/components/Footer.module.css'

const LAYANAN_LINKS = [
  { href: '/layanan/kehamilan', label: 'Kehamilan' },
  { href: '/layanan/anak', label: 'Anak & Keluarga' },
  { href: '/layanan/beauty', label: 'Beauty & Wellness' },
  { href: '/kelas', label: 'Kelas & Workshop' },
] as const

const NAVIGASI_LINKS = [
  { href: '/tentang-klinik', label: 'Tentang Amnion' },
  { href: '/dokter', label: 'Dokter' },
  { href: '/blog', label: 'Blog & Edukasi' },
  { href: '/booking', label: 'Buat Janji' },
  { href: '/kontak', label: 'Kontak' },
] as const

interface FooterProps {
  clinicName: string
  address: string
  whatsappNumber: string
  phoneDisplay: string
  email: string
  instagramUrl: string
  hoursWeekday: string
  hoursWeekend: string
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
}: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brand}>
            <Image
              src="/images/amnion-logo.webp"
              alt={clinicName}
              width={220}
              height={60}
            />
            <p className={styles.brandDesc}>
              Klinik premium untuk kehamilan, anak, beauty & wellness di Bintaro Sektor 9.
              Hangat seperti rumah, profesional seperti rumah sakit.
            </p>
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
              <Link
                href="https://facebook.com/amnion.clinic"
                aria-label={`Facebook ${clinicName}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FacebookLogo weight="regular" />
              </Link>
            </div>
          </div>

          <div className={styles.col}>
            <h5>Layanan</h5>
            <ul>
              {LAYANAN_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h5>Navigasi</h5>
            <ul>
              {NAVIGASI_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h5>Hubungi Kami</h5>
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
            <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>
            <Link href="/syarat-ketentuan">Syarat & Ketentuan</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
