import Image from 'next/image'
import type { AmbienceContent } from '@/lib/public-content/defaults'
import { cn } from '@/lib/utils'
import styles from '@/styles/components/AmbienceGallery.module.css'

const DEFAULT_CONTENT: AmbienceContent = {
  eyebrow: 'Ambience & Experience',
  titleLines: ['Klinik yang terasa', 'seperti di rumah.'],
  desc:
    'Setiap sudut Amnion Clinic dirancang agar ibu dan anak merasa tenang. Ruang USG yang hangat, ruang tunggu anak bertema taman, dan jendela besar yang membuka ke pepohonan Bintaro.',
  imageBigSrc: '/images/nature-view-ambience.webp',
  imageBigAlt: 'Ruang konsultasi dengan jendela menghadap taman',
  imageSmallOneSrc: '/images/child-lounge-ambience.webp',
  imageSmallOneAlt: 'Lounge anak bertema taman bermain',
  imageSmallTwoSrc: '/images/pediatric-room-ambience.webp',
  imageSmallTwoAlt: 'Ruang pediatrik bertema rumah',
  features: [
    {
      title: 'Ruang konsultasi private',
      desc:
        'Setiap pasien dilayani dalam ruang tertutup dengan jendela natural light — tanpa antri, tanpa rasa terburu-buru.',
    },
    {
      title: 'Area anak bertema taman',
      desc: 'Pohon, kelinci, dan mural yang membuat anak senang berkunjung — bukan takut ke dokter.',
    },
    {
      title: 'Standar higienis tinggi',
      desc: 'Sterilisasi alat, hand sanitizer di setiap area, dan protokol kebersihan yang dievaluasi rutin.',
    },
  ],
}

interface AmbienceGalleryProps {
  content?: AmbienceContent
}

interface AmbienceCard {
  src: string
  alt: string
  title: string
  desc: string
  size: 'big' | 'small'
}

function AmbienceFlipCard({ src, alt, title, desc, size }: AmbienceCard) {
  return (
    <article className={cn(styles.flipCard, styles[size])} tabIndex={0}>
      <div className={styles.flipInner}>
        <div className={cn(styles.flipFace, styles.flipFront)}>
          <Image
            src={src}
            alt={alt}
            fill
            sizes={size === 'big' ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 1024px) 100vw, 25vw'}
            className={styles.flipImage}
          />
        </div>
        <div className={cn(styles.flipFace, styles.flipBack)}>
          <span className={styles.flipKicker}>Ambience</span>
          <h3>{title}</h3>
          <p>{desc}</p>
        </div>
      </div>
    </article>
  )
}

export function AmbienceGallery({ content = DEFAULT_CONTENT }: AmbienceGalleryProps) {
  const [firstFeature, secondFeature, thirdFeature] = content.features
  const cards: AmbienceCard[] = [
    {
      src: content.imageBigSrc,
      alt: content.imageBigAlt,
      title: firstFeature?.title ?? 'Ruang konsultasi private',
      desc: firstFeature?.desc ?? content.desc,
      size: 'big',
    },
    {
      src: content.imageSmallOneSrc,
      alt: content.imageSmallOneAlt,
      title: secondFeature?.title ?? 'Area anak bertema taman',
      desc: secondFeature?.desc ?? content.desc,
      size: 'small',
    },
    {
      src: content.imageSmallTwoSrc,
      alt: content.imageSmallTwoAlt,
      title: thirdFeature?.title ?? 'Standar higienis tinggi',
      desc: thirdFeature?.desc ?? content.desc,
      size: 'small',
    },
  ]

  return (
    <div className={styles.grid}>
      <div className={styles.images}>
        {cards.map((card) => (
          <AmbienceFlipCard key={`${card.src}-${card.title}`} {...card} />
        ))}
      </div>

      <div className={styles.content}>
        <div className={styles.headerStack}>
          <span className="eyebrow">{content.eyebrow}</span>
          <div className="rule" />
          <h2 className={styles.title}>
            {content.titleLines.map((line, index) => (
              <span key={`${line}-${index}`}>
                {line}
                {index < content.titleLines.length - 1 && <br />}
              </span>
            ))}
          </h2>
        </div>
        <p className={styles.contentDesc}>{content.desc}</p>
      </div>
    </div>
  )
}
