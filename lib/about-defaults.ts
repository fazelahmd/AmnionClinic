import type { AboutIconKey } from '@/lib/about-icons'

export const ABOUT_PAGE_ID = 'singleton'

export interface TrustStat {
  value: string
  label: string
}

export interface AboutListItem {
  iconKey: AboutIconKey
  title: string
  desc: string
}

export interface PublicAboutContent {
  heroEyebrow: string
  heroTitleLine1: string
  heroTitleLine2: string
  heroTitleAccent: string
  heroDesc: string
  trustStats: TrustStat[]
  philosophyEyebrow: string
  philosophyTitleLine1: string
  philosophyTitleLine2: string
  philosophyDesc: string
  philosophyItems: AboutListItem[]
  visionEyebrow: string
  visionTitleLine1: string
  visionTitleLine2: string
  visionDesc: string
  visionFeatures: AboutListItem[]
}

export const ABOUT_DEFAULTS: PublicAboutContent = {
  heroEyebrow: 'Tentang Amnion Clinic',
  heroTitleLine1: 'Klinik dengan',
  heroTitleLine2: 'pintu yang',
  heroTitleAccent: 'terbuka.',
  heroDesc:
    'Sejak 2019, Amnion Clinic mendampingi keluarga di Bintaro melewati fase ibu hamil, melahirkan, membesarkan anak, hingga merawat diri sendiri — semua dalam satu tempat yang terasa seperti rumah.',
  trustStats: [
    { value: '2019', label: 'Berdiri di Bintaro' },
    { value: '12', label: 'Spesialis & terapis' },
    { value: '15K+', label: 'Keluarga dilayani' },
  ],
  philosophyEyebrow: 'Filosofi Kami',
  philosophyTitleLine1: 'Klinik personal,',
  philosophyTitleLine2: 'dengan hati keluarga.',
  philosophyDesc:
    'Amnion dibangun dari pengalaman pribadi pendirinya menjadi seorang ibu — dan menyadari bahwa klinik ideal adalah klinik yang terasa seperti rumah, bukan rumah sakit.',
  philosophyItems: [
    {
      iconKey: 'Heart',
      title: 'Personal & Tidak Terburu',
      desc: 'Setiap pasien dijadwalkan dengan slot yang cukup — bukan dikejar antrean.',
    },
    {
      iconKey: 'ShieldCheck',
      title: 'Terkurasi Dokter',
      desc: 'Semua layanan, treatment, dan kelas dirancang & disetujui tim medis kami.',
    },
    {
      iconKey: 'HouseSimple',
      title: 'Terasa Seperti Rumah',
      desc: 'Interior yang hangat, ramah anak, dan dirancang menghilangkan rasa cemas.',
    },
    {
      iconKey: 'Leaf',
      title: 'Holistik & Modern',
      desc: 'Menggabungkan kedokteran modern dengan pendekatan wellness yang holistik.',
    },
    {
      iconKey: 'UsersThree',
      title: 'Untuk Keluarga',
      desc: 'Pasangan & keluarga inti welcome menemani — bukan momen sendirian.',
    },
    {
      iconKey: 'FlowerTulip',
      title: 'Aman & Transparan',
      desc: 'Setiap bahan, prosedur, dan biaya dijelaskan terbuka sejak awal.',
    },
  ],
  visionEyebrow: 'Visi & Misi',
  visionTitleLine1: 'Mendampingi setiap',
  visionTitleLine2: 'fase keluarga muda.',
  visionDesc:
    'Misi kami sederhana: membuat setiap kunjungan ke klinik terasa hangat dan personal — bukan transaksional. Kami percaya kesehatan ibu, anak, dan diri sendiri adalah satu kesatuan yang harus dirawat bersama.',
  visionFeatures: [
    {
      iconKey: 'Target',
      title: 'Visi',
      desc: 'Menjadi klinik pilihan utama keluarga muda di Indonesia untuk fase kehamilan, anak, dan wellness.',
    },
    {
      iconKey: 'Compass',
      title: 'Misi',
      desc: 'Memberikan layanan medis personal, hangat, dan terkurasi — dalam suasana yang menenangkan.',
    },
    {
      iconKey: 'Star',
      title: 'Nilai',
      desc: 'Personal · Transparan · Holistik · Untuk Keluarga · Aman & Modern.',
    },
  ],
}
