import Image from 'next/image'
import { Armchair, Tree, SprayBottle } from '@phosphor-icons/react/dist/ssr'
import type { AmbienceContent } from '@/lib/public-content/defaults'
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

export function AmbienceGallery({ content = DEFAULT_CONTENT }: AmbienceGalleryProps) {
  const [firstFeature, secondFeature, thirdFeature] = content.features
  return (
    <div className={styles.grid}>
      <div className={styles.images}>
        <div className={styles.big}>
          <Image
            src={content.imageBigSrc}
            alt={content.imageBigAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div className={styles.small}>
          <Image
            src={content.imageSmallOneSrc}
            alt={content.imageSmallOneAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
          />
        </div>
        <div className={styles.small}>
          <Image
            src={content.imageSmallTwoSrc}
            alt={content.imageSmallTwoAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
          />
        </div>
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

        <div className={styles.featureList}>
          <div className={styles.featureRow}>
            <div className={`${styles.featureIc} ${styles.icRose}`}>
              <Armchair weight="regular" />
            </div>
            <div className={styles.featureText}>
              <h4>{firstFeature?.title}</h4>
              <p>{firstFeature?.desc}</p>
            </div>
          </div>
          <div className={styles.featureRow}>
            <div className={`${styles.featureIc} ${styles.icSage}`}>
              <Tree weight="regular" />
            </div>
            <div className={styles.featureText}>
              <h4>{secondFeature?.title}</h4>
              <p>{secondFeature?.desc}</p>
            </div>
          </div>
          <div className={styles.featureRow}>
            <div className={`${styles.featureIc} ${styles.icChampagne}`}>
              <SprayBottle weight="regular" />
            </div>
            <div className={styles.featureText}>
              <h4>{thirdFeature?.title}</h4>
              <p>{thirdFeature?.desc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
