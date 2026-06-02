/**
 * Konten 3 pilar layanan. Bertindak sebagai seed/source-of-truth untuk
 * /layanan dan /layanan/[slug] sebelum DB dihidupkan.
 *
 * Setelah API `/api/layanan` aktif, halaman akan baca dari DB; data di sini
 * dipakai untuk `prisma/seed.ts`.
 */

export type ServiceTone = 'rose' | 'sage' | 'champagne'

export type ServiceSlug = 'kehamilan' | 'anak' | 'beauty'

/** Nama ikon Phosphor (PascalCase). Komponen meng-resolve ke JSX. */
export type IconName =
  // pilar icons
  | 'Baby'
  | 'UsersThree'
  | 'FlowerLotus'
  // sub-service icons
  | 'RadioButton'
  | 'Dna'
  | 'PersonSimpleTaiChi'
  | 'HeartStraight'
  | 'Flower'
  | 'Stethoscope'
  | 'Brain'
  | 'BabyCarriage'
  | 'BowlFood'
  | 'Syringe'
  | 'Plant'
  | 'Sparkle'
  | 'Drop'
  | 'PersonArmsSpread'
  | 'Heart'
  // facility icons
  | 'Monitor'
  | 'Armchair'
  | 'ShieldCheck'
  | 'Tree'
  | 'MusicNotes'
  | 'Sun'

export interface SubService {
  title: string
  description: string
  icon: IconName
  imageSrc?: string
  imageAlt?: string
}

export interface FacilityFeature {
  title: string
  description: string
  icon: IconName
  tone?: ServiceTone
}

export interface TrustItem {
  value: string
  label: string
}

export interface ServiceContent {
  slug: ServiceSlug
  /** Untuk PillarCard / nav. */
  pilarBadge: string
  /** Display name pendek (mis. "Kehamilan & Women's Care"). */
  shortName: string
  /** Eyebrow di hero. */
  heroEyebrow: string
  /** Title hero — array baris, terakhir adalah accent. */
  heroTitle: { lines: string[]; accent: string }
  heroDesc: string
  /** Strip statistik di hero. */
  heroTrust: TrustItem[]
  /** Foto hero + caption tag. */
  heroBackground: { src: string; alt: string }
  heroCaption: { iconName: IconName; title: string; sub: string }
  /** Section "detail" — daftar sub-layanan. */
  detailEyebrow: string
  detailTitle: { lines: string[] }
  detailDesc: string
  subServices: SubService[]
  tone: ServiceTone
  /** Section "ambience/fasilitas". */
  facilityEyebrow: string
  facilityTitle: { lines: string[] }
  facilityDesc: string
  facilityImage: { src: string; alt: string }
  facilityFeatures: FacilityFeature[]
  /** Caption di kolom kiri form booking pada halaman ini. */
  bookingTagline: { eyebrow: string; titleLines: string[] }
}

export const SERVICES: Record<ServiceSlug, ServiceContent> = {
  kehamilan: {
    slug: 'kehamilan',
    pilarBadge: 'Kehamilan',
    shortName: "Prenatal & Women's Care",
    heroEyebrow: 'Pilar 01 · Prenatal Care',
    heroTitle: {
      lines: ['Mendampingi', 'setiap detak'],
      accent: 'kehamilan.',
    },
    heroDesc:
      'Konsultasi pra-kehamilan, USG 2D/4D, fetal medicine, dan persiapan persalinan dalam suasana yang tenang.',
    heroTrust: [
      { value: '2D/4D', label: 'Teknologi USG terkini' },
      { value: 'NIPT', label: 'Skrining genetik akurat' },
      { value: 'By appointment', label: 'Slot konsultasi' },
    ],
    heroBackground: {
      src: '/images/Ruang-Obgyn.webp',
      alt: 'Ruang obgyn Amnion Clinic dengan perangkat USG dan sofa pendamping',
    },
    heroCaption: {
      iconName: 'Monitor',
      title: 'Ruang USG & Pemeriksaan',
      sub: 'Layar besar, ruang tenang',
    },
    detailEyebrow: 'Layanan Kehamilan',
    detailTitle: {
      lines: ['Semua yang dibutuhkan', 'seorang ibu hamil.'],
    },
    detailDesc:
      'Layanan terkurasi dokter spesialis — dari trimester pertama hingga persiapan persalinan dan pasca melahirkan.',
    tone: 'rose',
    subServices: [
      {
        title: 'Konsultasi Obgyn',
        description:
          'Pendampingan kehamilan & kesehatan reproduksi oleh dokter spesialis kandungan.',
        icon: 'Baby',
        imageSrc:
          '/images/cards/sub-services/kehamilan/amnion-subservice-kehamilan-konsultasi-obgyn-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi obgyn di Amnion Clinic',
      },
      {
        title: 'USG 2D / 4D',
        description:
          'Pemantauan tumbuh kembang janin dengan teknologi terkini di ruang yang tenang.',
        icon: 'RadioButton',
        imageSrc:
          '/images/cards/sub-services/kehamilan/amnion-subservice-kehamilan-usg-2d-4d-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet pemeriksaan USG 2D dan 4D',
      },
      {
        title: 'Fetal Medicine & NIPT',
        description:
          'Skrining genetik non-invasif untuk mengetahui kondisi kromosom bayi sejak dini.',
        icon: 'Dna',
        imageSrc:
          '/images/cards/sub-services/kehamilan/amnion-subservice-kehamilan-fetal-medicine-nipt-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi fetal medicine dan NIPT',
      },
      {
        title: 'Prenatal Yoga & Senam',
        description:
          'Kelas mingguan untuk meredakan keluhan dan mempersiapkan persalinan.',
        icon: 'PersonSimpleTaiChi',
        imageSrc:
          '/images/cards/sub-services/kehamilan/amnion-subservice-kehamilan-prenatal-yoga-senam-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet prenatal yoga dan senam hamil',
      },
      {
        title: 'Konseling Laktasi',
        description:
          'Persiapan menyusui & solusi masalah laktasi bersama konselor tersertifikasi.',
        icon: 'HeartStraight',
        imageSrc:
          '/images/cards/sub-services/kehamilan/amnion-subservice-kehamilan-konseling-laktasi-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konseling laktasi',
      },
      {
        title: 'Postpartum Care',
        description:
          'Perawatan ibu pasca melahirkan — fisik dan mental, holistik dan personal.',
        icon: 'Flower',
        imageSrc:
          '/images/cards/sub-services/kehamilan/amnion-subservice-kehamilan-postpartum-care-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet postpartum care',
      },
    ],
    facilityEyebrow: 'Fasilitas Prenatal',
    facilityTitle: { lines: ['Ruang USG', 'yang menenangkan.'] },
    facilityDesc:
      'Dibuat agar ibu hamil bisa benar-benar rileks. Pencahayaan lembut, kursi pendamping, layar besar untuk melihat si kecil di dalam kandungan.',
    facilityImage: {
      src: '/images/bed-view-ambience.webp',
      alt: 'Ruang USG Amnion Clinic',
    },
    facilityFeatures: [
      {
        title: 'USG 4D Real-time',
        description:
          'Lihat ekspresi si kecil di layar besar — pendamping bisa ikut menyaksikan dengan nyaman.',
        icon: 'Monitor',
        tone: 'rose',
      },
      {
        title: 'Pendamping welcome',
        description:
          'Pasangan & keluarga inti bisa menemani di ruangan — bukan momen sendirian.',
        icon: 'Armchair',
        tone: 'rose',
      },
      {
        title: 'Privasi penuh',
        description:
          'Ruang tertutup dengan tirai dan kontrol suhu — setiap pasien dilayani satu per satu.',
        icon: 'ShieldCheck',
        tone: 'rose',
      },
    ],
    bookingTagline: {
      eyebrow: 'Booking Kunjungan',
      titleLines: ['Konsultasi obgyn', '& USG di Amnion.'],
    },
  },

  anak: {
    slug: 'anak',
    pilarBadge: 'Anak & Keluarga',
    shortName: 'Child & Family Care',
    heroEyebrow: 'Pilar 02 · Child & Family Care',
    heroTitle: {
      lines: ['Tumbuh sehat,', 'tumbuh'],
      accent: 'bahagia.',
    },
    heroDesc:
      'Dokter anak, psikolog, dan terapi tumbuh kembang dalam suasana klinik yang ramah si kecil.',
    heroTrust: [
      { value: 'IDAI', label: 'Standar imunisasi' },
      { value: 'Newborn', label: 'Care & konsultasi' },
      { value: 'Terapi', label: 'Tumbuh kembang' },
    ],
    heroBackground: {
      src: '/images/child-room-full-view.webp',
      alt: 'Ruang pemeriksaan anak Amnion Clinic dengan dekorasi ramah anak',
    },
    heroCaption: {
      iconName: 'Tree',
      title: 'Lounge Anak',
      sub: 'Bermain sambil menunggu',
    },
    detailEyebrow: 'Layanan Anak',
    detailTitle: {
      lines: ['Tumbuh kembang anak', 'dipandu spesialis.'],
    },
    detailDesc:
      'Dari newborn hingga remaja, layanan kami dipandu dokter anak, psikolog, dan terapis bersertifikat dalam suasana yang ramah keluarga.',
    tone: 'sage',
    subServices: [
      {
        title: 'Dokter Spesialis Anak',
        description:
          'Konsultasi tumbuh kembang, anak sakit, dan vaksinasi rutin dari dokter Sp.A.',
        icon: 'Stethoscope',
        imageSrc:
          '/images/cards/sub-services/anak/amnion-subservice-anak-dokter-spesialis-anak-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi dokter spesialis anak',
      },
      {
        title: 'Psikologi Anak',
        description:
          'Asesmen dan terapi untuk isu emosi, perilaku, dan tumbuh kembang sosial.',
        icon: 'Brain',
        imageSrc:
          '/images/cards/sub-services/anak/amnion-subservice-anak-psikologi-anak-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet sesi psikologi anak',
      },
      {
        title: 'Newborn Care',
        description:
          'Perawatan bayi baru lahir — homecare 7 hari atau konsultasi di klinik.',
        icon: 'BabyCarriage',
        imageSrc:
          '/images/cards/sub-services/anak/amnion-subservice-anak-newborn-care-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet edukasi newborn care',
      },
      {
        title: 'MPASI & Nutrisi',
        description:
          'Workshop dan konsultasi MPASI agar transisi makan bayi berjalan lancar.',
        icon: 'BowlFood',
        imageSrc:
          '/images/cards/sub-services/anak/amnion-subservice-anak-mpasi-nutrisi-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi MPASI dan nutrisi anak',
      },
      {
        title: 'Imunisasi Lengkap',
        description:
          'Vaksin sesuai jadwal IDAI dengan vaksin teregistrasi BPOM.',
        icon: 'Syringe',
        imageSrc:
          '/images/cards/sub-services/anak/amnion-subservice-anak-imunisasi-lengkap-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi imunisasi anak',
      },
      {
        title: 'Terapi Tumbuh Kembang',
        description:
          'Play therapy dan stimulasi tumbuh kembang oleh terapis bersertifikat.',
        icon: 'Plant',
        imageSrc:
          '/images/cards/sub-services/anak/amnion-subservice-anak-terapi-tumbuh-kembang-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet terapi tumbuh kembang anak',
      },
    ],
    facilityEyebrow: 'Fasilitas Pediatric',
    facilityTitle: { lines: ['Ruang anak yang', 'menghilangkan rasa takut.'] },
    facilityDesc:
      'Setiap detail dirancang agar anak senang datang ke klinik — mural lembut, mainan steril, dan dokter yang ramah si kecil.',
    facilityImage: {
      src: '/images/child-room-ambience.webp',
      alt: 'Kamar anak Amnion Clinic',
    },
    facilityFeatures: [
      {
        title: 'Tema taman & rumah',
        description:
          'Mural daun, pohon, dan binatang lucu di dinding ruang tunggu dan koridor.',
        icon: 'Tree',
        tone: 'sage',
      },
      {
        title: 'Distraksi positif',
        description:
          'Mainan, buku cerita, dan musik lembut yang membuat suasana ramah anak.',
        icon: 'MusicNotes',
        tone: 'sage',
      },
      {
        title: 'Higienis & aman',
        description:
          'Mainan dan furniture rutin disterilisasi setiap hari sebelum dan sesudah jam praktik.',
        icon: 'ShieldCheck',
        tone: 'sage',
      },
    ],
    bookingTagline: {
      eyebrow: 'Booking Kunjungan',
      titleLines: ['Konsultasi dokter', 'anak di Amnion.'],
    },
  },

  beauty: {
    slug: 'beauty',
    pilarBadge: 'Beauty & Wellness',
    shortName: 'Beauty & Wellness Aman',
    heroEyebrow: 'Pilar 03 · Beauty & Wellness',
    heroTitle: {
      lines: ['Cantik aman,', 'tenang dari'],
      accent: 'dalam.',
    },
    heroDesc:
      'Treatment beauty & wellness yang dikurasi dokter untuk bumil, busui, dan wanita aktif.',
    heroTrust: [
      { value: 'Dokter', label: 'Review tindakan' },
      { value: 'BPOM', label: 'Treatment teregistrasi' },
      { value: 'Bumil', label: 'Aman untuk bumil & busui' },
    ],
    heroBackground: {
      src: '/images/nature-view-ambience.webp',
      alt: 'Ruang treatment Amnion Clinic dengan pemandangan hijau',
    },
    heroCaption: {
      iconName: 'Sun',
      title: 'Treatment Room',
      sub: 'Natural light & pemandangan hijau',
    },
    detailEyebrow: 'Layanan Beauty & Wellness',
    detailTitle: { lines: ['Perawatan diri', 'yang dipercaya dokter.'] },
    detailDesc:
      'Setiap treatment ditinjau oleh dokter untuk memastikan kandungan dan prosedurnya aman — termasuk untuk ibu hamil dan menyusui.',
    tone: 'champagne',
    subServices: [
      {
        title: 'Facial Treatment',
        description:
          'Facial aman bumil & busui dengan produk yang sudah ditinjau kandungannya.',
        icon: 'Sparkle',
        imageSrc:
          '/images/cards/sub-services/beauty/amnion-subservice-beauty-facial-treatment-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet facial treatment',
      },
      {
        title: 'Skin Booster',
        description:
          'Injeksi hidrasi mendalam untuk kulit yang lebih kenyal dan glowing.',
        icon: 'Drop',
        imageSrc:
          '/images/cards/sub-services/beauty/amnion-subservice-beauty-skin-booster-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi skin booster',
      },
      {
        title: 'Infus Vitamin',
        description:
          'IV therapy untuk imunitas, energi, dan recovery — in-clinic & homecare.',
        icon: 'Syringe',
        imageSrc:
          '/images/cards/sub-services/beauty/amnion-subservice-beauty-infus-vitamin-iv-therapy-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet infus vitamin',
      },
      {
        title: 'Body Shaping',
        description:
          'Proportional body shaping injection dengan teknologi non-invasif.',
        icon: 'PersonArmsSpread',
        imageSrc:
          '/images/cards/sub-services/beauty/amnion-subservice-beauty-body-shaping-non-invasive-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi body shaping',
      },
      {
        title: 'Vaginal Care',
        description:
          'Vaginal wash dan rejuvenation oleh dokter — privasi terjaga.',
        icon: 'Heart',
        imageSrc:
          '/images/cards/sub-services/beauty/amnion-subservice-beauty-vaginal-care-private-consultation-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi vaginal care',
      },
      {
        title: 'Stem Cell Therapy',
        description:
          'Terapi regeneratif untuk peremajaan kulit dan jaringan tubuh.',
        icon: 'Dna',
        imageSrc:
          '/images/cards/sub-services/beauty/amnion-subservice-beauty-stem-cell-therapy-regenerative-wellness-1600x1600.webp',
        imageAlt: 'Ilustrasi siluet konsultasi stem cell therapy',
      },
    ],
    facilityEyebrow: 'Treatment Room',
    facilityTitle: { lines: ['Pemandangan hijau', 'yang menenangkan.'] },
    facilityDesc:
      'Ruang treatment dengan jendela besar menghadap pepohonan — recliner ergonomis, aromaterapi lembut, dan kontrol suhu.',
    facilityImage: {
      src: '/images/nature-view-ambience.webp',
      alt: 'Ruang treatment beauty Amnion Clinic',
    },
    facilityFeatures: [
      {
        title: 'Natural light',
        description:
          'Pencahayaan alami dari jendela besar — hemat energi dan menenangkan.',
        icon: 'Sun',
        tone: 'champagne',
      },
      {
        title: 'Recliner ergonomis',
        description:
          'Kursi treatment yang nyaman untuk sesi infus atau facial 60–90 menit.',
        icon: 'Armchair',
        tone: 'champagne',
      },
      {
        title: 'Aromaterapi lembut',
        description:
          'Diffuser dengan minyak esensial yang aman dan disesuaikan kebutuhan.',
        icon: 'Flower',
        tone: 'champagne',
      },
    ],
    bookingTagline: {
      eyebrow: 'Booking Treatment',
      titleLines: ['Reservasi sesi', 'beauty Anda.'],
    },
  },
}

export const SERVICE_SLUGS: ServiceSlug[] = ['kehamilan', 'anak', 'beauty']
