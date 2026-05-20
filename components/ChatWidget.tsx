'use client'

import { ChatTeardropDots, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import styles from '@/styles/components/ChatWidget.module.css'

export interface ChatWidgetProps {
  /** Endpoint untuk sistem chatbot eksternal. Saat kosong → fallback ke WhatsApp. */
  endpoint?: string
  /** Nomor WhatsApp (format internasional tanpa +). */
  clinicPhone: string
  /** Pesan pre-fill saat fallback ke WhatsApp. */
  fallbackMessage?: string
}

/**
 * Floating chat widget — inject point untuk sistem AI chatbot eksternal.
 *
 * Selama `endpoint` belum disambungkan, tombol akan langsung membuka WhatsApp
 * sehingga pengunjung tetap punya jalur kontak instan.
 */
export function ChatWidget({ endpoint, clinicPhone, fallbackMessage }: ChatWidgetProps) {
  const hasEndpoint = Boolean(endpoint?.trim())

  if (!hasEndpoint) {
    const cleaned = clinicPhone.replace(/[^\d]/g, '')
    const waUrl = fallbackMessage
      ? `https://wa.me/${cleaned}?text=${encodeURIComponent(fallbackMessage)}`
      : `https://wa.me/${cleaned}`

    return (
      <a
        href={waUrl}
        className={styles.fab}
        aria-label="Hubungi Amnion Clinic via WhatsApp"
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsappLogo weight="fill" />
      </a>
    )
  }

  // TODO: render chat panel saat endpoint tersedia. Tetap pakai FAB sebagai trigger.
  return (
    <button
      type="button"
      className={styles.fab}
      aria-label="Buka chat dengan Amnion Clinic"
      data-endpoint={endpoint}
    >
      <ChatTeardropDots weight="fill" />
    </button>
  )
}
