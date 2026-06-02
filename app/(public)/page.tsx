import {
  Baby,
  FlowerLotus,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import { HomeAnimatedHero } from '@/components/public/AnimatedHero'
import { MarqueeStrip } from '@/components/public/MarqueeStrip'
import { PromoCarousel } from '@/components/public/PromoCarousel'
import { ContentTitle } from '@/components/public/ContentTitle'
import { SectionHeader } from '@/components/public/SectionHeader'
import { PillarAccordion } from '@/components/public/PillarCard'
import { AmbienceGallery } from '@/components/public/AmbienceGallery'
import { ClassCard, ClassGrid } from '@/components/public/ClassCard'
import { ClassIcon } from '@/components/public/ClassIcon'
import { TestimonialsSection } from '@/components/public/TestimonialsSection'
import { CtaBanner } from '@/components/public/CtaBanner'
import { getPublicClasses } from '@/lib/queries/public-classes'
import { getPublicContent } from '@/lib/queries/public-content'
import { getPublicPromos } from '@/lib/queries/public-promos'
import { getPublicSettings } from '@/lib/queries/public-settings'
import { getPublicTestimonials } from '@/lib/queries/public-testimonials'

export const revalidate = 300

const BERANDA_CLASS_IDS = ['prenatal-yoga', 'workshop-mpasi', 'kelas-laktasi'] as const
const BERANDA_CLASS_ID_SET = new Set<string>(BERANDA_CLASS_IDS)

export default async function HomePage() {
  const content = await getPublicContent()
  const settings = await getPublicSettings()
  const testimonials = await getPublicTestimonials({ limit: 3 })
  const promos = await getPublicPromos({ limit: 8 })
  const classes = await getPublicClasses()
  const home = content.home
  const featuredClasses = [
    ...BERANDA_CLASS_IDS
      .map((id) => classes.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    ...classes.filter((c) => !BERANDA_CLASS_ID_SET.has(c.id)),
  ].slice(0, 3)

  const pillarItems = [
    {
      number: '01',
      tone: 'rose' as const,
      badge: home.pillars.kehamilan.badge,
      title: home.pillars.kehamilan.title,
      description: home.pillars.kehamilan.description,
      image: home.pillars.kehamilan.imageSrc,
      items: home.pillars.kehamilan.items,
      linkLabel: home.pillars.kehamilan.linkLabel,
      href: '/layanan/kehamilan',
      icon: <Baby weight="regular" />,
    },
    {
      number: '02',
      tone: 'sage' as const,
      badge: home.pillars.anak.badge,
      title: home.pillars.anak.title,
      description: home.pillars.anak.description,
      image: home.pillars.anak.imageSrc,
      items: home.pillars.anak.items,
      linkLabel: home.pillars.anak.linkLabel,
      href: '/layanan/anak',
      icon: <UsersThree weight="regular" />,
    },
    {
      number: '03',
      tone: 'champagne' as const,
      badge: home.pillars.beauty.badge,
      title: home.pillars.beauty.title,
      description: home.pillars.beauty.description,
      image: home.pillars.beauty.imageSrc,
      items: home.pillars.beauty.items,
      linkLabel: home.pillars.beauty.linkLabel,
      href: '/layanan/beauty',
      icon: <FlowerLotus weight="regular" />,
    },
  ]

  return (
    <>
      <HomeAnimatedHero content={home.hero} />
      <MarqueeStrip items={home.marqueeItems} />

      {/* ── 3 Pilar Layanan — Horizontal Accordion ── */}
      <section className="section section-bleed" id="layanan">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow={home.pillarsHeader.eyebrow}
            title={<ContentTitle lines={home.pillarsHeader.titleLines} />}
            desc={home.pillarsHeader.desc}
          />
        </div>
        <PillarAccordion pillars={pillarItems} />
      </section>

      {/* ── Ambience ── */}
      <section className="section section-alt section-bleed">
        <div className="container">
          <AmbienceGallery content={home.ambience} />
        </div>
      </section>

      <PromoCarousel promos={promos} waNumber={settings.whatsappNumber} header={home.promoHeader} />

      {/* ── Kelas & Workshop ── */}
      <section className="section section-alt section-bleed" id="kelas">
        <div className="container">
          <SectionHeader
            layout="between"
            eyebrow={home.classesHeader.eyebrow}
            title={<ContentTitle lines={home.classesHeader.titleLines} />}
            desc={home.classesHeader.desc}
          />

          <ClassGrid>
            {featuredClasses.map((c) => (
              <ClassCard
                key={c.id}
                {...c}
                imageIcon={<ClassIcon name={c.imageIcon} />}
              />
            ))}
          </ClassGrid>
        </div>
      </section>

      <TestimonialsSection testimonials={testimonials} header={content.global.testimonials} />

      <CtaBanner content={content.global.ctaBanner} />
    </>
  )
}
