import type { Metadata } from 'next'
import { ArrowRight, CalendarCheck, Clock, Phone, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { BookingForm } from '@/components/public/BookingForm'
import { whatsappUrl } from '@/lib/utils'
import pageStyles from '@/styles/components/PublicPage.module.css'

export const metadata: Metadata = {
  title: 'Booking Appointment',
  description:
    'Buat janji kunjungan ke Amnion Clinic. Isi form singkat dan tim klinik akan menghubungi via WhatsApp dalam 1x24 jam.',
}

export default function BookingPage() {
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER ?? '6287778108320'

  return (
    <>
      <Hero
        background={{
          src: '/images/bed-view.webp',
          alt: 'Ruang pemeriksaan Amnion Clinic',
        }}
        eyebrow="Booking Appointment"
        title={
          <>
            Buat janji
            <br />
            tanpa antre.
          </>
        }
        desc="Isi data singkat. Tim Amnion akan menghubungi Anda via WhatsApp untuk konfirmasi jadwal."
        primaryCta={{
          href: '#booking',
          label: 'Isi Form Booking',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: whatsappUrl(
            waNumber,
            'Halo Amnion Clinic, saya ingin membuat janji konsultasi.',
          ),
          label: 'WhatsApp Klinik',
          icon: <WhatsappLogo weight="fill" />,
        }}
        trust={[
          { value: '1x24', label: 'Jam konfirmasi' },
          { value: '09–21', label: 'Weekday appointment' },
          { value: 'WA', label: 'Konfirmasi via WhatsApp' },
        ]}
      />

      <section className="section section-alt">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow="Alur Booking"
            title={
              <>
                Satu form,
                <br />
                lalu kami konfirmasi.
              </>
            }
            desc="Booking formal membantu tim klinik menyiapkan dokter, ruang, dan slot waktu sebelum Anda datang."
          />

          <div className={pageStyles.articleGrid}>
            <div className={pageStyles.listItem}>
              <span className={pageStyles.listIcon}>
                <CalendarCheck weight="regular" />
              </span>
              <div>
                <div className={pageStyles.listTitle}>Pilih layanan dan tanggal</div>
                <div className={pageStyles.listDesc}>
                  Isi nama, nomor WhatsApp, layanan, tanggal preferensi, dan catatan singkat.
                </div>
              </div>
            </div>
            <div className={pageStyles.listItem}>
              <span className={pageStyles.listIcon}>
                <Phone weight="regular" />
              </span>
              <div>
                <div className={pageStyles.listTitle}>Tim klinik menghubungi Anda</div>
                <div className={pageStyles.listDesc}>
                  Admin akan mengonfirmasi ketersediaan jadwal dan memberi arahan sebelum kunjungan.
                </div>
              </div>
            </div>
            <div className={pageStyles.listItem}>
              <span className={pageStyles.listIcon}>
                <Clock weight="regular" />
              </span>
              <div>
                <div className={pageStyles.listTitle}>Datang sesuai appointment</div>
                <div className={pageStyles.listDesc}>
                  Model by appointment membantu kunjungan terasa lebih tenang dan teratur.
                </div>
              </div>
            </div>
            <div className={pageStyles.listItem}>
              <span className={pageStyles.listIcon}>
                <ArrowRight weight="regular" />
              </span>
              <div>
                <div className={pageStyles.listTitle}>Butuh respons lebih cepat?</div>
                <div className={pageStyles.listDesc}>
                  Tombol WhatsApp tetap tersedia sebagai jalur langsung untuk kebutuhan mendesak.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BookingForm />
    </>
  )
}
