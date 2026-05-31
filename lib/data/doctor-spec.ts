import type { Pilar, SpecType } from '@prisma/client'

export interface SpecConfig {
  /** Dropdown display label */
  label: string
  /** Auto-derived pilar */
  pilar: Pilar
  /** Suggested title gelar (auto-fill saat admin pilih spec) */
  suggestedTitle: string
  /** File foto background di /public/images/doctor-backgrounds/ */
  bgFile: string
  /** CSS class key di DoctorCard module untuk bg + gradient fallback */
  bgClass:
    | 'specObgyn'
    | 'specLaktasi'
    | 'specDokterUmum'
    | 'specDokterAnak'
    | 'specPsikolog'
    | 'specEstetika'
    | 'specWellness'
  /** Tone untuk badge / fallback */
  tone: 'rose' | 'sage' | 'champagne'
  /** Hint singkat untuk admin */
  hint: string
}

/**
 * Menggunakan string literal untuk key — bukan SpecType.OBGYN — karena Prisma
 * enum runtime object kadang tidak ter-resolve di Webpack dev (stale cache).
 * Literal string tetap type-safe via Record<SpecType, …>.
 */
export const SPEC_CONFIG: Record<SpecType, SpecConfig> = {
  OBGYN: {
    label: 'Obgyn (Sp.OG)',
    pilar: 'KEHAMILAN',
    suggestedTitle: 'Sp.OG',
    bgFile: 'obgyn.webp',
    bgClass: 'specObgyn',
    tone: 'rose',
    hint: 'Dokter spesialis kebidanan & kandungan',
  },
  LAKTASI_BIDAN: {
    label: 'Laktasi / Bidan',
    pilar: 'KEHAMILAN',
    suggestedTitle: 'A.Md.Keb',
    bgFile: 'laktasi.webp',
    bgClass: 'specLaktasi',
    tone: 'rose',
    hint: 'Bidan, konselor laktasi, instruktur senam hamil',
  },
  DOKTER_UMUM: {
    label: 'Dokter Umum',
    pilar: 'ANAK',
    suggestedTitle: 'dr.',
    bgFile: 'dokter-anak.webp',
    bgClass: 'specDokterUmum',
    tone: 'sage',
    hint: 'Dokter umum untuk konsultasi kesehatan keluarga dan pemeriksaan dasar',
  },
  DOKTER_ANAK: {
    label: 'Dokter Anak (Sp.A)',
    pilar: 'ANAK',
    suggestedTitle: 'Sp.A',
    bgFile: 'dokter-anak.webp',
    bgClass: 'specDokterAnak',
    tone: 'sage',
    hint: 'Dokter spesialis anak',
  },
  PSIKOLOG_TERAPIS: {
    label: 'Psikolog / Terapis',
    pilar: 'ANAK',
    suggestedTitle: 'M.Psi',
    bgFile: 'psikolog.webp',
    bgClass: 'specPsikolog',
    tone: 'sage',
    hint: 'Psikolog anak/dewasa, terapis baby massage, play therapy',
  },
  ESTETIKA_DERMATO: {
    label: 'Estetika / Dermatologi',
    pilar: 'BEAUTY_WELLNESS',
    suggestedTitle: 'Sp.DV',
    bgFile: 'estetika.webp',
    bgClass: 'specEstetika',
    tone: 'champagne',
    hint: 'Dokter dermatologi, treatment facial & vaginal care',
  },
  WELLNESS_NUTRISI: {
    label: 'Wellness / Nutrisi',
    pilar: 'BEAUTY_WELLNESS',
    suggestedTitle: 'Sp.GK',
    bgFile: 'wellness.webp',
    bgClass: 'specWellness',
    tone: 'champagne',
    hint: 'Konsultan wellness, infus vitamin, nutrisi',
  },
}

export const SPEC_TYPES: SpecType[] = [
  'OBGYN',
  'LAKTASI_BIDAN',
  'DOKTER_UMUM',
  'DOKTER_ANAK',
  'PSIKOLOG_TERAPIS',
  'ESTETIKA_DERMATO',
  'WELLNESS_NUTRISI',
]

export function getSpecConfig(specType: SpecType): SpecConfig {
  return SPEC_CONFIG[specType] ?? SPEC_CONFIG.OBGYN
}

/** Public URL untuk background. File ada di /public/images/doctor-backgrounds/. */
export function specBackgroundUrl(specType: SpecType): string {
  return `/images/doctor-backgrounds/${SPEC_CONFIG[specType].bgFile}`
}
