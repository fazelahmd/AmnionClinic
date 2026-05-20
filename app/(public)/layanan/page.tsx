import type { Metadata } from 'next'
import {
  ArrowRight,
  Baby,
  CalendarCheck,
  FlowerLotus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/public/Hero'
import { SectionHeader } from '@/components/public/SectionHeader'
import { PillarCard, PillarGrid } from '@/components/public/PillarCard'
import { Button } from '@/components/ui/Button'
import { SERVICES } from '@/lib/data/services'

export const metadata: Metadata = {
  title: 'Layanan — 3 Pilar Mother, Child & Wellness',
  description:
    'Tiga pilar layanan Amnion Clinic — Kehamilan, Anak & Keluarga, dan Beauty & Wellness Aman. Semua dikurasi dokter spesialis di Bintaro Sektor 9.',
}

const PILLAR_ICONS = {
  kehamilan: <Baby weight="regular" />,
  anak: <UsersThree weight="regular" />,
  beauty: <FlowerLotus weight="regular" />,
} as const

const PILLAR_NUMBER: Record<string, string> = {
  kehamilan: '01',
  anak: '02',
  beauty: '03',
}

export default function LayananIndexPage() {
  return (
    <>
      <Hero
        background={{
          src: '/images/hero-main.webp',
          alt: 'Front desk dan resepsionis Amnion Clinic',
        }}
        eyebrow="Layanan · 3 Pilar"
        title={
          <>
            Satu klinik,
            <br />
            tiga pilar yang
            <br />
            <span className="accent">terkurasi.</span>
          </>
        }
        desc="Tiga pilar layanan yang dirancang untuk perjalanan ibu, anak, dan perawatan diri yang aman."
        primaryCta={{
          href: '/booking',
          label: 'Jadwalkan Konsultasi',
          icon: <CalendarCheck weight="regular" />,
        }}
        secondaryCta={{
          href: '#pilar',
          label: 'Jelajahi Pilar',
          icon: <ArrowRight weight="regular" />,
        }}
        trust={[
          { value: '15K+', label: 'Keluarga dilayani' },
          { value: '12', label: 'Spesialis & terapis' },
          { value: '3', label: 'Pilar layanan terkurasi' },
        ]}
      />

      <section className="section" id="pilar">
        <div className="container">
          <SectionHeader
            layout="center"
            eyebrow="Tiga Pilar Layanan"
            title={
              <>
                Dari pra-kehamilan hingga
                <br />
                perawatan diri.
              </>
            }
            desc="Klik salah satu pilar untuk melihat detail sub-layanan, fasilitas, dan tim dokter di setiap pilarnya."
          />

          <PillarGrid>
            {(['kehamilan', 'anak', 'beauty'] as const).map((slug) => {
              const s = SERVICES[slug]
              return (
                <PillarCard
                  key={slug}
                  number={PILLAR_NUMBER[slug]}
                  tone={s.tone}
                  badge={s.pilarBadge}
                  title={s.shortName}
                  description={s.heroDesc}
                  items={s.subServices.slice(0, 4).map((sub) => sub.title)}
                  linkLabel={`Lihat layanan ${slug === 'beauty' ? 'beauty' : slug}`}
                  href={`/layanan/${slug}`}
                  icon={PILLAR_ICONS[slug]}
                />
              )
            })}
          </PillarGrid>
        </div>
      </section>

      {/* CTA strip */}
      <section className="section section-dark section-tight">
        <div className="container" style={{ textAlign: 'center' }}>
          <SectionHeader
            ivory
            layout="center"
            eyebrow="Tidak yakin pilar mana?"
            title={
              <>
                Tim kami siap
                <br />
                bantu memilih.
              </>
            }
            desc="Hubungi WhatsApp Amnion — staf klinik akan mengarahkan ke layanan dan dokter yang paling sesuai dengan kebutuhanmu."
          />
          <div
            style={{
              display: 'flex',
              gap: 'var(--s3)',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginTop: 'var(--s5)',
            }}
          >
            <Button href="/booking" variant="ivory-solid" size="lg">
              <CalendarCheck weight="regular" />
              Buat Janji
            </Button>
            <Button href="/kontak" variant="ivory" size="lg">
              Hubungi Klinik
              <ArrowRight weight="regular" />
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
