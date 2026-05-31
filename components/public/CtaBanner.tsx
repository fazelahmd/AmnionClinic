'use client'

import { CalendarCheck } from '@phosphor-icons/react/dist/ssr'
import { Button } from '@/components/ui/Button'
import styles from '@/styles/components/CtaBanner.module.css'

interface CtaBannerProps {
  content?: {
    title: string
    desc: string
    buttonLabel: string
  }
}

const DEFAULT_CONTENT = {
  title: 'Siap berkonsultasi?',
  desc:
    'Tim dokter spesialis kami siap memberikan layanan terbaik untuk perjalanan kesehatan dan kehamilan Anda. Jadwalkan kunjungan Anda sekarang.',
  buttonLabel: 'Buat Janji Sekarang',
}

export function CtaBanner({ content = DEFAULT_CONTENT }: CtaBannerProps) {
  return (
    <section className="section section-bleed">
      <div className="container">
        <div className={styles.banner}>
          <div className={styles.content}>
            <h2 className={styles.title}>{content.title}</h2>
            <p className={styles.desc}>{content.desc}</p>
          </div>
          <div className={styles.actions}>
            <Button href="/booking" variant="primary" size="xl">
              <CalendarCheck weight="regular" />
              {content.buttonLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
