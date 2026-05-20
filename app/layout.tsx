import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google'
import '../styles/globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://amnionclinic.com'),
  title: {
    default: 'Amnion Clinic — Mother, Child & Wellness di Bintaro',
    template: '%s · Amnion Clinic',
  },
  description:
    'Klinik premium untuk kehamilan, anak, beauty & wellness di Bintaro Sektor 9. Layanan kandungan, dokter anak, prenatal yoga, dan perawatan aman untuk bumil & busui.',
  keywords: [
    'klinik kandungan Bintaro',
    'dokter anak Bintaro',
    'prenatal yoga',
    'NIPT',
    'Amnion Clinic',
    'klinik kehamilan Tangerang Selatan',
  ],
  authors: [{ name: 'Amnion Clinic' }],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Amnion Clinic',
    url: '/',
    title: 'Amnion Clinic — Mother, Child & Wellness di Bintaro',
    description:
      'Klinik premium untuk kehamilan, anak, beauty & wellness di Bintaro Sektor 9, Tangerang Selatan.',
    images: [
      {
        url: '/images/hero-main.webp',
        width: 1448,
        height: 1086,
        alt: 'Amnion Clinic — Klinik premium di Bintaro Sektor 9',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Amnion Clinic — Mother, Child & Wellness di Bintaro',
    description:
      'Klinik premium untuk kehamilan, anak, beauty & wellness di Bintaro Sektor 9, Tangerang Selatan.',
    images: ['/images/hero-main.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
  },
}

export const viewport: Viewport = {
  themeColor: '#FAF8F5',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  )
}
