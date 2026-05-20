/**
 * Konten kelas & workshop. Source-of-truth sebelum DB hidup.
 * Setelah `Class` model di Prisma aktif, halaman akan baca dari DB;
 * data di sini dipakai untuk seed.
 */

export type ClassTone = 'rose' | 'sage' | 'champagne'

export type ClassCategory = 'PRENATAL' | 'POSTPARTUM' | 'ANAK' | 'LIVE'

/** Nama ikon Phosphor (PascalCase). */
export type ClassIconName =
  | 'PersonSimpleTaiChi'
  | 'PersonSimpleRun'
  | 'BowlFood'
  | 'Baby'
  | 'HeartStraight'
  | 'VideoCamera'

export interface ClassItem {
  id: string
  title: string
  description: string
  category: ClassCategory
  badge: string
  tone: ClassTone
  scheduleDay: string
  scheduleTime: string
  /** Jumlah slot atau text (mis. "Tanpa batas"). */
  quota: number | string
  /** Harga dalam rupiah; 0 = gratis. */
  price: number
  priceOld?: number | null
  /** Apakah kelas berulang setiap minggu (utk strip jadwal mingguan). */
  recurring: boolean
  imageLabel: string
  imageIcon: ClassIconName
}

export const CLASSES: ClassItem[] = [
  {
    id: 'prenatal-yoga',
    title: 'Prenatal Yoga',
    description:
      'Sesi yoga 60 menit yang dirancang untuk meredakan keluhan kehamilan dan mempersiapkan persalinan.',
    category: 'PRENATAL',
    badge: 'Prenatal · Trimester 2–3',
    tone: 'rose',
    scheduleDay: 'Kamis & Minggu',
    scheduleTime: '09.00 WIB',
    quota: '8 slot',
    price: 50_000,
    recurring: true,
    imageLabel: '[ FOTO KELAS · YOGA ]',
    imageIcon: 'PersonSimpleTaiChi',
  },
  {
    id: 'senam-hamil',
    title: 'Senam Hamil',
    description:
      'Olahraga ringan terstruktur untuk usia kehamilan 28 minggu ke atas — gratis untuk pasien Amnion.',
    category: 'PRENATAL',
    badge: 'Prenatal · 28 minggu+',
    tone: 'rose',
    scheduleDay: 'Sabtu',
    scheduleTime: '10.00 WIB',
    quota: '12 slot',
    price: 0,
    recurring: true,
    imageLabel: '[ FOTO KELAS · SENAM ]',
    imageIcon: 'PersonSimpleRun',
  },
  {
    id: 'workshop-mpasi',
    title: 'Workshop MPASI Pertama',
    description:
      'Panduan lengkap mulai MPASI dari dokter anak, ahli gizi, dan demo masak untuk orang tua baru.',
    category: 'ANAK',
    badge: 'Anak · 6–24 bulan',
    tone: 'sage',
    scheduleDay: 'Minggu, 7 Jun',
    scheduleTime: '10.00 WIB',
    quota: '12 slot',
    price: 450_000,
    recurring: false,
    imageLabel: '[ FOTO KELAS · MPASI ]',
    imageIcon: 'BowlFood',
  },
  {
    id: 'workshop-newborn',
    title: 'Workshop Newborn Care',
    description:
      'Persiapan merawat bayi baru lahir — memandikan, kain, kolik, hingga rutinitas tidur.',
    category: 'POSTPARTUM',
    badge: 'Postpartum · Calon Orang Tua',
    tone: 'sage',
    scheduleDay: 'Sabtu, 21 Jun',
    scheduleTime: '13.00 WIB',
    quota: '10 slot',
    price: 350_000,
    recurring: false,
    imageLabel: '[ FOTO KELAS · NEWBORN ]',
    imageIcon: 'Baby',
  },
  {
    id: 'kelas-laktasi',
    title: 'Kelas Laktasi & Menyusui',
    description:
      'Persiapan menyusui, perawatan payudara, dan solusi masalah laktasi dari konselor tersertifikasi.',
    category: 'POSTPARTUM',
    badge: 'Postpartum · Busui',
    tone: 'champagne',
    scheduleDay: 'Sabtu, 13 Jun',
    scheduleTime: '13.00 WIB',
    quota: '10 slot',
    price: 350_000,
    recurring: false,
    imageLabel: '[ FOTO KELAS · LAKTASI ]',
    imageIcon: 'HeartStraight',
  },
  {
    id: 'live-adhd-parenting',
    title: 'LIVE: ADHD & Parenting',
    description:
      'Sesi edukasi via Instagram Live bersama psikolog anak. Tanya-jawab langsung dengan ahli.',
    category: 'LIVE',
    badge: 'Live · Instagram',
    tone: 'champagne',
    scheduleDay: 'Selasa, 24 Jun',
    scheduleTime: '20.00 WIB',
    quota: 'Tanpa batas',
    price: 0,
    recurring: false,
    imageLabel: '[ FOTO KELAS · ADHD ]',
    imageIcon: 'VideoCamera',
  },
]

export const RECURRING_CLASSES = CLASSES.filter((c) => c.recurring)
