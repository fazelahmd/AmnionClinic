import type { Metadata } from 'next'
import { ArrowRight, CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { DoctorCard, DoctorGrid } from '@/components/public/DoctorCard'
import { Button } from '@/components/ui/Button'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicDoctors } from '@/lib/queries/public-doctors'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Dokter & Terapis',
  description:
    'Daftar dokter dan terapis Amnion Clinic untuk layanan kehamilan, anak, psikologi, laktasi, beauty, dan wellness.',
}

export default async function DokterPage() {
  const [content, doctors] = await Promise.all([
    getPublicContent(),
    getPublicDoctors(),
  ])
  const dokter = content.dokter
  return (
    <>
      <Hero
        background={{
          src: dokter.hero.backgroundSrc,
          alt: dokter.hero.backgroundAlt,
        }}
        eyebrow={dokter.hero.eyebrow}
        title={<ContentTitle lines={dokter.hero.titleLines} accent={dokter.hero.accent} />}
        desc={dokter.hero.desc}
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
            eyebrow={dokter.listHeader.eyebrow}
            title={<ContentTitle lines={dokter.listHeader.titleLines} />}
            desc={dokter.listHeader.desc}
            action={
              <Button href="/booking" variant="secondary">
                {dokter.bookingButtonLabel}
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
