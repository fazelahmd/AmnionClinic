import {
  Baby,
  FlowerLotus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { HomeHero } from '@/components/public/Hero'
import { MarqueeStrip } from '@/components/public/MarqueeStrip'
import { PromoCarousel } from '@/components/public/PromoCarousel'
import { SectionHeader } from '@/components/public/SectionHeader'
import { PillarCard, PillarGrid } from '@/components/public/PillarCard'
import { AmbienceGallery } from '@/components/public/AmbienceGallery'
import { ClassCard, ClassGrid } from '@/components/public/ClassCard'
import { ClassIcon } from '@/components/public/ClassIcon'
import { TestimonialsSection } from '@/components/public/TestimonialsSection'
import { BookingForm } from '@/components/public/BookingForm'
import { CLASSES } from '@/lib/data/classes'
import { getPublicPromos } from '@/lib/queries/public-promos'
import { getPublicSettings } from '@/lib/queries/public-settings'
import { getPublicTestimonials } from '@/lib/queries/public-testimonials'

export const revalidate = 300

const BERANDA_CLASS_IDS = ['prenatal-yoga', 'workshop-mpasi', 'kelas-laktasi'] as const
const BERANDA_CLASSES = BERANDA_CLASS_IDS
  .map((id) => CLASSES.find((c) => c.id === id))
  .filter((c): c is NonNullable<typeof c> => Boolean(c))

export default async function HomePage() {
  const [testimonials, promos, settings] = await Promise.all([
    getPublicTestimonials({ limit: 3 }),
    getPublicPromos({ limit: 8 }),
    getPublicSettings(),
  ])
  return (
    <>
      <HomeHero />
      <MarqueeStrip />

      {/* ── 3 Pilar Layanan ── */}
      <section className="section" id="layanan">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow="Layanan · Tiga Pilar"
            title={
              <>
                Dari pra-kehamilan
                <br />
                hingga pascamelahirkan.
              </>
            }
            desc="Dirancang menyeluruh untuk perjalanan keluarga — setiap layanan dikurasi oleh dokter spesialis dan diberikan dalam suasana klinik yang hangat dan personal."
          />

          <PillarGrid>
            <PillarCard
              number="01"
              tone="rose"
              badge="Kehamilan"
              title="Prenatal & Women's Care"
              description="Pendampingan trimester pertama hingga menjelang persalinan dengan tim obgyn dan fetal medicine yang berpengalaman."
              items={[
                'Konsultasi Obgyn & USG 2D/4D',
                'Fetal Medicine & NIPT',
                'Prenatal Yoga & Senam Hamil',
                'Konseling Laktasi',
              ]}
              linkLabel="Lihat layanan kehamilan"
              href="/layanan/kehamilan"
              icon={<Baby weight="regular" />}
            />
            <PillarCard
              number="02"
              tone="sage"
              badge="Anak & Keluarga"
              title="Child & Family Care"
              description="Tumbuh kembang anak yang sehat dan bahagia, didampingi dokter anak, psikolog, dan terapis yang ramah si kecil."
              items={[
                'Dokter Spesialis Anak',
                'Psikologi Anak & Play Therapy',
                'Newborn Care & Baby Massage',
                'Kelas MPASI & Parenting',
              ]}
              linkLabel="Lihat layanan anak"
              href="/layanan/anak"
              icon={<UsersThree weight="regular" />}
            />
            <PillarCard
              number="03"
              tone="champagne"
              badge="Beauty & Wellness"
              title="Beauty & Wellness Aman"
              description="Treatment kecantikan yang dikurasi dokter — aman untuk bumil dan busui, dengan bahan dan prosedur yang transparan."
              items={[
                'Facial & Skin Booster',
                'Infus Vitamin & IV Therapy',
                'Body Shaping & Vaginal Care',
                'Stem Cell Therapy',
              ]}
              linkLabel="Lihat layanan beauty"
              href="/layanan/beauty"
              icon={<FlowerLotus weight="regular" />}
            />
          </PillarGrid>
        </div>
      </section>

      {/* ── Ambience ── */}
      <section className="section section-alt">
        <div className="container">
          <AmbienceGallery />
        </div>
      </section>

      <PromoCarousel promos={promos} waNumber={settings.whatsappNumber} />

      {/* ── Kelas & Workshop ── */}
      <section className="section section-alt" id="kelas">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow="Kelas & Workshop"
            title={
              <>
                Belajar bareng,
                <br />
                bertumbuh bareng.
              </>
            }
            desc="Kelas mingguan dan workshop spesial untuk ibu hamil, ibu menyusui, dan orang tua baru — dipandu langsung oleh dokter dan terapis kami."
          />

          <ClassGrid>
            {BERANDA_CLASSES.map((c) => (
              <ClassCard
                key={c.id}
                {...c}
                imageIcon={<ClassIcon name={c.imageIcon} />}
              />
            ))}
          </ClassGrid>
        </div>
      </section>

      <TestimonialsSection testimonials={testimonials} />

      <BookingForm />
    </>
  )
}
