import { SettingKey } from '@prisma/client'
import { sanitizePhone, sanitizeText } from '@/lib/sanitize'

export const SETTING_KEYS = Object.values(SettingKey)
export const VALID_KEY = new Set<string>(SETTING_KEYS)

export type SettingsMap = Partial<Record<SettingKey, string>>

interface FieldConfig {
  maxLength: number
  multiline?: boolean
  /** Phone normalization: strip non-digits. */
  phone?: boolean
  /** URL validation (http/https only). */
  url?: boolean
  /** Email shape check. */
  email?: boolean
  label: string
}

export const FIELD_CONFIG: Record<SettingKey, FieldConfig> = {
  clinic_name:     { label: 'Nama klinik',         maxLength: 120 },
  address:         { label: 'Alamat',              maxLength: 400, multiline: true },
  whatsapp_number: { label: 'Nomor WhatsApp',      maxLength: 24, phone: true },
  phone_number:    { label: 'Nomor telepon',       maxLength: 32 },
  hours_weekday:   { label: 'Jam Senin–Jumat',     maxLength: 80 },
  hours_weekend:   { label: 'Jam Sabtu–Minggu',    maxLength: 80 },
  instagram_url:   { label: 'Instagram URL',       maxLength: 240, url: true },
  maps_embed_url:  { label: 'Google Maps embed URL', maxLength: 600, url: true },
  maps_link:       { label: 'Google Maps link',    maxLength: 400, url: true },
  email:           { label: 'Email',               maxLength: 160, email: true },
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/**
 * Kalau user paste full <iframe ...> HTML, ekstrak src URL-nya.
 */
function extractIframeSrc(raw: string): string {
  const match = /<iframe[^>]*\bsrc=["']([^"']+)["']/i.exec(raw)
  return match ? match[1] : raw
}

/**
 * Validate + sanitize a single value berdasarkan FIELD_CONFIG.
 * Returns the cleaned string, atau set errors[key] dan return ''.
 */
export function sanitizeSettingValue(
  key: SettingKey,
  value: unknown,
  errors: Record<string, string>,
): string {
  const config = FIELD_CONFIG[key]

  // Khusus maps_embed_url: terima full iframe HTML, auto-ambil src-nya
  // sebelum sanitizeText menghapus tag <iframe>.
  let preprocessed = value
  if (key === SettingKey.maps_embed_url && typeof value === 'string') {
    preprocessed = extractIframeSrc(value)
  }

  const text = config.phone
    ? sanitizePhone(preprocessed)
    : sanitizeText(preprocessed, { maxLength: config.maxLength, multiline: config.multiline })

  if (!text) return ''

  if (config.phone && !/^(\+?62|0)8\d{8,12}$/.test(text)) {
    errors[key] = `${config.label}: format nomor tidak valid.`
    return ''
  }
  if (config.url && !isHttpUrl(text)) {
    errors[key] = `${config.label}: harus URL http/https valid.`
    return ''
  }
  if (config.email && !isValidEmail(text)) {
    errors[key] = `${config.label}: format email tidak valid.`
    return ''
  }
  // Maps embed harus dari domain google.com (iframe di halaman publik)
  if (key === SettingKey.maps_embed_url) {
    try {
      const host = new URL(text).hostname.toLowerCase()
      if (host !== 'google.com' && !host.endsWith('.google.com')) {
        errors[key] = `${config.label}: harus URL dari google.com (embed Google Maps).`
        return ''
      }
    } catch {
      errors[key] = `${config.label}: URL tidak valid.`
      return ''
    }
  }
  return text
}
