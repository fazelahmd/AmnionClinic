import type { Metadata } from 'next'
import { ArrowRight, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { DoctorCard, DoctorGrid } from '@/components/public/DoctorCard'
import { Button } from '@/components/ui/Button'
import { getPublicDoctors } from '@/lib/queries/public-doctors'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Dokter & Terapis',
  description:
    'Daftar dokter dan terapis Amnion Clinic untuk layanan kehamilan, anak, psikologi, laktasi, beauty, dan wellness.',
}

export default async function DokterPage() {
  const doctors = await getPublicDoctors()
  return (
    <>
      <Hero
        background={{
          src: '/images/nature-view-room.webp',
          alt: 'Ruang konsultasi Amnion Clinic',
        }}
        eyebrow="Tim Dokter & Terapis"
        title={
          <>
            Pilih spesialis
            <br />
            yang sesuai.
          </>
        }
        desc="Dokter kandungan, dokter anak, psikolog, konselor laktasi, dan terapis keluarga dalam satu klinik."
        primaryCta={{
          href: '/booking',
          label: 'Buat Janji',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '#daftar-dokter',
          label: 'Lihat Jadwal',
          icon: <ArrowRight weight="regular" />,
        }}
        trust={[
          { value: '3', label: 'Pilar layanan' },
          { value: '8+', label: 'Dokter & terapis' },
          { value: 'WA', label: 'Konfirmasi jadwal' },
        ]}
      />

      <section className="section" id="daftar-dokter">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow="Daftar Tim"
            title={
              <>
                Dokter, psikolog,
                <br />
                dan terapis.
              </>
            }
            desc="Jadwal dapat berubah mengikuti ketersediaan dokter. Admin akan mengonfirmasi slot final setelah Anda mengirim booking."
            action={
              <Button href="/booking" variant="secondary">
                Booking Sekarang
                <CalendarCheck weight="regular" />
              </Button>
            }
          />

          <DoctorGrid>
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} {...doctor} />
            ))}
          </DoctorGrid>
        </div>
      </section>
    </>
  )
}
