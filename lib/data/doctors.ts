import type { SpecType } from '@prisma/client'
import type { DoctorCardData } from '@/components/public/DoctorCard'

export interface DoctorProfile extends DoctorCardData {
  slug: string
  bio: string
  services: string[]
  education?: string
  specType: SpecType
}

export const DOCTORS: DoctorProfile[] = [
  {
    id: 'charnaen-ibrahim',
    slug: 'charnaen-ibrahim',
    name: 'dr. M. Charnaen Ibrahim',
    role: 'Sp.OG · Founder, Dokter Kandungan',
    badge: 'Obgyn',
    tone: 'rose',
    specType: 'OBGYN',
    bio: 'Dokter kandungan yang mendampingi pemeriksaan kehamilan, USG, konsultasi kesehatan reproduksi, dan persiapan persalinan dengan pendekatan personal.',
    services: ['Konsultasi Obgyn', 'USG 2D / 4D', 'Kehamilan risiko tinggi', 'Program hamil'],
    schedules: [
      { day: 'Sen', time: '09–17' },
      { day: 'Rab', time: '09–17' },
      { day: 'Jum', time: '13–21' },
    ],
  },
  {
    id: 'dhimas-naufal',
    slug: 'dhimas-naufal',
    name: 'dr. Dhimas Naufal',
    role: 'Sp.A · Spesialis Anak',
    badge: 'Dokter Anak',
    tone: 'sage',
    specType: 'DOKTER_ANAK',
    bio: 'Dokter spesialis anak untuk konsultasi anak sakit, imunisasi, tumbuh kembang, dan pendampingan orang tua baru.',
    services: ['Konsultasi DSA', 'Imunisasi', 'Tumbuh kembang', 'Newborn care'],
    schedules: [
      { day: 'Sel', time: '09–15' },
      { day: 'Kam', time: '09–17' },
      { day: 'Sab', time: '09–15' },
    ],
  },
  {
    id: 'kartika-ramadhayani',
    slug: 'kartika-ramadhayani',
    name: 'dr. Kartika Ramadhayani',
    role: 'Sp.OG · Dokter Kandungan',
    badge: 'Obgyn',
    tone: 'rose',
    specType: 'OBGYN',
    bio: 'Dokter kandungan untuk pemeriksaan rutin, edukasi trimester, konsultasi keluhan kehamilan, dan rencana persalinan.',
    services: ['Pemeriksaan kehamilan', 'USG', 'Konsultasi trimester', 'Kesehatan perempuan'],
    schedules: [
      { day: 'Sen', time: '13–21' },
      { day: 'Rab', time: '13–21' },
      { day: 'Sab', time: '09–15' },
    ],
  },
  {
    id: 'psikolog-anak-dewasa',
    slug: 'psikolog-anak-dewasa',
    name: 'Psikolog Anak & Dewasa',
    role: 'M.Psi · Psikologi Klinis',
    badge: 'Psikologi',
    tone: 'sage',
    specType: 'PSIKOLOG_TERAPIS',
    bio: 'Layanan psikologi untuk anak, remaja, dewasa, dan keluarga, termasuk asesmen awal dan sesi konseling terarah.',
    services: ['Konseling keluarga', 'Psikologi anak', 'Play therapy', 'Parenting support'],
    schedules: [
      { day: 'Sel', time: '10–18' },
      { day: 'Jum', time: '10–18' },
    ],
  },
  {
    id: 'dokter-spesialis-kandungan',
    slug: 'dokter-spesialis-kandungan',
    name: 'Dokter Spesialis Kandungan',
    role: 'Sp.OG · Jadwal by appointment',
    badge: 'Obgyn',
    tone: 'rose',
    specType: 'OBGYN',
    bio: 'Slot dokter kandungan tambahan untuk konsultasi terjadwal. Tim admin akan mengarahkan pasien ke dokter yang tersedia sesuai kebutuhan.',
    services: ['Konsultasi Obgyn', 'USG', 'Program hamil', 'Keluhan reproduksi'],
    schedules: [
      { day: 'Kam', time: '13–21' },
      { day: 'Min', time: '09–15' },
    ],
  },
  {
    id: 'dokter-spesialis-anak',
    slug: 'dokter-spesialis-anak',
    name: 'Dokter Spesialis Anak',
    role: 'Sp.A · Jadwal by appointment',
    badge: 'Dokter Anak',
    tone: 'sage',
    specType: 'DOKTER_ANAK',
    bio: 'Slot dokter anak tambahan untuk pemeriksaan anak sakit, vaksinasi, dan konsultasi tumbuh kembang.',
    services: ['Konsultasi anak', 'Vaksinasi', 'Tumbuh kembang', 'Nutrisi anak'],
    schedules: [
      { day: 'Rab', time: '09–15' },
      { day: 'Min', time: '09–15' },
    ],
  },
  {
    id: 'konselor-laktasi',
    slug: 'konselor-laktasi',
    name: 'Konselor Laktasi',
    role: 'Laktasi · Menyusui & postpartum',
    badge: 'Laktasi',
    tone: 'rose',
    specType: 'LAKTASI_BIDAN',
    bio: 'Pendampingan menyusui untuk persiapan kelahiran, pelekatan, produksi ASI, pumping, dan tantangan menyusui awal.',
    services: ['Konseling laktasi', 'Persiapan menyusui', 'Pelekatan bayi', 'Postpartum care'],
    schedules: [
      { day: 'Sab', time: '10–15' },
      { day: 'Min', time: '10–15' },
    ],
  },
  {
    id: 'terapis-tumbuh-kembang',
    slug: 'terapis-tumbuh-kembang',
    name: 'Terapis Tumbuh Kembang',
    role: 'Terapis · Anak & keluarga',
    badge: 'Terapi Anak',
    tone: 'sage',
    specType: 'PSIKOLOG_TERAPIS',
    bio: 'Pendampingan stimulasi anak melalui sesi terstruktur yang ramah anak dan disesuaikan dengan rekomendasi dokter atau psikolog.',
    services: ['Play therapy', 'Stimulasi anak', 'Observasi awal', 'Parent coaching'],
    schedules: [
      { day: 'Sel', time: '13–18' },
      { day: 'Kam', time: '13–18' },
    ],
  },
  {
    id: 'dokter-estetika',
    slug: 'dokter-estetika',
    name: 'Dokter Estetika',
    role: 'Sp.DV · Treatment aman untuk bumil & busui',
    badge: 'Estetika',
    tone: 'champagne',
    specType: 'ESTETIKA_DERMATO',
    bio: 'Dokter estetika untuk facial, chemical peeling, dan treatment yang aman bagi ibu hamil maupun menyusui dengan bahan dan prosedur transparan.',
    services: ['Facial aman bumil & busui', 'Chemical peeling', 'Vaginal care', 'Body shaping'],
    schedules: [
      { day: 'Rab', time: '13–21' },
      { day: 'Sab', time: '10–17' },
    ],
  },
  {
    id: 'konsultan-wellness',
    slug: 'konsultan-wellness',
    name: 'Konsultan Wellness',
    role: 'Sp.GK · Nutrisi & infus vitamin',
    badge: 'Wellness',
    tone: 'champagne',
    specType: 'WELLNESS_NUTRISI',
    bio: 'Konsultan wellness untuk konsultasi nutrisi, infus vitamin, skin booster, dan program pemulihan postpartum yang personal.',
    services: ['Infus vitamin / IV therapy', 'Konsultasi nutrisi', 'Skin booster', 'Postpartum recovery'],
    schedules: [
      { day: 'Jum', time: '10–17' },
      { day: 'Min', time: '10–15' },
    ],
  },
]

export function getDoctorBySlug(slug: string) {
  return DOCTORS.find((doctor) => doctor.slug === slug)
}
