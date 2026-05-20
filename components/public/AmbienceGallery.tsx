import Image from 'next/image'
import { Armchair, Tree, SprayBottle } from '@phosphor-icons/react/dist/ssr'
import styles from '@/styles/components/AmbienceGallery.module.css'

export function AmbienceGallery() {
  return (
    <div className={styles.grid}>
      <div className={styles.images}>
        <div className={styles.big}>
          <Image
            src="/images/nature-view-ambience.webp"
            alt="Ruang konsultasi dengan jendela menghadap taman"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div className={styles.small}>
          <Image
            src="/images/child-lounge-ambience.webp"
            alt="Lounge anak bertema taman bermain"
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
          />
        </div>
        <div className={styles.small}>
          <Image
            src="/images/pediatric-room-ambience.webp"
            alt="Ruang pediatrik bertema rumah"
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
          />
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.headerStack}>
          <span className="eyebrow">Ambience & Experience</span>
          <div className="rule" />
          <h2 className={styles.title}>
            Klinik yang terasa
            <br />
            seperti di rumah.
          </h2>
        </div>
        <p className={styles.contentDesc}>
          Setiap sudut Amnion Clinic dirancang agar ibu dan anak merasa tenang. Ruang USG yang
          hangat, ruang tunggu anak bertema taman, dan jendela besar yang membuka ke pepohonan
          Bintaro.
        </p>

        <div className={styles.featureList}>
          <div className={styles.featureRow}>
            <div className={`${styles.featureIc} ${styles.icRose}`}>
              <Armchair weight="regular" />
            </div>
            <div className={styles.featureText}>
              <h4>Ruang konsultasi private</h4>
              <p>
                Setiap pasien dilayani dalam ruang tertutup dengan jendela natural light — tanpa
                antri, tanpa rasa terburu-buru.
              </p>
            </div>
          </div>
          <div className={styles.featureRow}>
            <div className={`${styles.featureIc} ${styles.icSage}`}>
              <Tree weight="regular" />
            </div>
            <div className={styles.featureText}>
              <h4>Area anak bertema taman</h4>
              <p>
                Pohon, kelinci, dan mural yang membuat anak senang berkunjung — bukan takut ke
                dokter.
              </p>
            </div>
          </div>
          <div className={styles.featureRow}>
            <div className={`${styles.featureIc} ${styles.icChampagne}`}>
              <SprayBottle weight="regular" />
            </div>
            <div className={styles.featureText}>
              <h4>Standar higienis tinggi</h4>
              <p>
                Sterilisasi alat, hand sanitizer di setiap area, dan protokol kebersihan yang
                dievaluasi rutin.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
