import type { IconName, ServiceContent, ServiceSlug, ServiceTone } from '@/lib/data/services'
import { SERVICES } from '@/lib/data/services'

export const PUBLIC_CONTENT_KEY = 'public-pages-v1'

export interface HeroContent {
  backgroundSrc: string
  backgroundAlt: string
  eyebrow: string
  titleLines: string[]
  accent?: string
  desc: string
}

export interface SectionContent {
  eyebrow: string
  titleLines: string[]
  desc: string
}

export interface CtaContent extends SectionContent {
  primaryLabel: string
  secondaryLabel?: string
}

export interface PillarSummaryContent {
  badge: string
  title: string
  description: string
  imageSrc: string
  items: string[]
  linkLabel: string
}

export interface AmbienceFeatureContent {
  title: string
  desc: string
}

export interface AmbienceContent extends SectionContent {
  imageBigSrc: string
  imageBigAlt: string
  imageSmallOneSrc: string
  imageSmallOneAlt: string
  imageSmallTwoSrc: string
  imageSmallTwoAlt: string
  features: AmbienceFeatureContent[]
}

export interface BookingStepContent {
  title: string
  desc: string
}

export interface ServiceDetailEditableContent {
  hero: HeroContent
  heroTrust: Array<{ value: string; label: string }>
  detail: SectionContent
  subServices: Array<{
    title: string
    description: string
    icon: IconName
    imageSrc: string
    imageAlt: string
  }>
  facility: SectionContent & {
    imageSrc: string
    imageAlt: string
    features: Array<{ title: string; description: string; icon: IconName; tone?: ServiceTone }>
  }
}

export interface PublicSiteContent {
  layout: {
    topbarAppointmentLabel: string
    servicesDropdownLabel: string
    navbarBookingLabel: string
    drawerServicesTitle: string
    drawerNavigationTitle: string
    serviceNavLabels: {
      kehamilan: string
      anak: string
      beauty: string
      kelas: string
    }
    siteNavLabels: {
      tentang: string
      dokter: string
      blog: string
      booking: string
      kontak: string
    }
    footerBrandDesc: string
    footerServicesTitle: string
    footerNavigationTitle: string
    footerContactTitle: string
    footerPrivacyLabel: string
    footerTermsLabel: string
    facebookUrl: string
    chatFallbackMessage: string
  }
  global: {
    ctaBanner: {
      title: string
      desc: string
      buttonLabel: string
    }
    testimonials: SectionContent
  }
  home: {
    hero: HeroContent
    marqueeItems: string[]
    pillarsHeader: SectionContent
    pillars: Record<ServiceSlug, PillarSummaryContent>
    ambience: AmbienceContent
    promoHeader: SectionContent
    classesHeader: SectionContent
  }
  layanan: {
    hero: HeroContent
    pillarsHeader: SectionContent
    pillarSummaries: Record<ServiceSlug, PillarSummaryContent>
    cta: CtaContent
  }
  tentang: {
    heroBackgroundSrc: string
    heroBackgroundAlt: string
    visionImageSrc: string
    visionImageAlt: string
    primaryCtaLabel: string
    secondaryCtaLabel: string
  }
  services: Record<ServiceSlug, ServiceDetailEditableContent>
  kelas: {
    hero: HeroContent
    recurringHeader: SectionContent
    allHeader: SectionContent
    emptyText: string
    cta: CtaContent
    questionWaMessage: string
    privateWaMessage: string
  }
  dokter: {
    hero: HeroContent
    listHeader: SectionContent
    bookingButtonLabel: string
    detailHeroEyebrow: string
    detailProfileHeader: SectionContent
    detailServiceDesc: string
    detailNoScheduleText: string
    detailPrimaryLabel: string
    detailSecondaryLabel: string
  }
  blog: {
    hero: HeroContent
    listHeader: SectionContent
    emptyText: string
    articleButtonLabel: string
    detailBackgroundSrc: string
    detailBackgroundAlt: string
    detailAsideHeader: SectionContent
    detailPrimaryLabel: string
    detailSecondaryLabel: string
  }
  booking: {
    hero: HeroContent
    flowHeader: SectionContent
    steps: BookingStepContent[]
  }
  kontak: {
    hero: HeroContent
    header: SectionContent
    mapFallbackDesc: string
    mapButtonLabel: string
    whatsappButtonLabel: string
    addressLabel: string
    whatsappLabel: string
    hoursLabel: string
    instagramLabel: string
    emailLabel: string
  }
}

function serviceDetailDefaults(service: ServiceContent): ServiceDetailEditableContent {
  return {
    hero: {
      backgroundSrc: service.heroBackground.src,
      backgroundAlt: service.heroBackground.alt,
      eyebrow: service.heroEyebrow,
      titleLines: service.heroTitle.lines,
      accent: service.heroTitle.accent,
      desc: service.heroDesc,
    },
    heroTrust: service.heroTrust,
    detail: {
      eyebrow: service.detailEyebrow,
      titleLines: service.detailTitle.lines,
      desc: service.detailDesc,
    },
    subServices: service.subServices.map((sub) => ({
      ...sub,
      imageSrc: sub.imageSrc ?? '',
      imageAlt: sub.imageAlt ?? sub.title,
    })),
    facility: {
      eyebrow: service.facilityEyebrow,
      titleLines: service.facilityTitle.lines,
      desc: service.facilityDesc,
      imageSrc: service.facilityImage.src,
      imageAlt: service.facilityImage.alt,
      features: service.facilityFeatures,
    },
  }
}

export const PUBLIC_CONTENT_DEFAULTS: PublicSiteContent = {
  layout: {
    topbarAppointmentLabel: 'By appointment only',
    servicesDropdownLabel: 'Layanan',
    navbarBookingLabel: 'Buat Janji',
    drawerServicesTitle: 'Layanan',
    drawerNavigationTitle: 'Navigasi',
    serviceNavLabels: {
      kehamilan: 'Kehamilan',
      anak: 'Anak & Keluarga',
      beauty: 'Beauty & Wellness',
      kelas: 'Kelas & Workshop',
    },
    siteNavLabels: {
      tentang: 'Tentang Amnion',
      dokter: 'Dokter',
      blog: 'Blog & Edukasi',
      booking: 'Buat Janji',
      kontak: 'Kontak',
    },
    footerBrandDesc:
      'Klinik premium untuk kehamilan, anak, beauty & wellness di Bintaro Sektor 9. Hangat seperti rumah, profesional seperti rumah sakit.',
    footerServicesTitle: 'Layanan',
    footerNavigationTitle: 'Navigasi',
    footerContactTitle: 'Hubungi Kami',
    footerPrivacyLabel: 'Kebijakan Privasi',
    footerTermsLabel: 'Syarat & Ketentuan',
    facebookUrl: 'https://facebook.com/amnion.clinic',
    chatFallbackMessage: 'Halo Amnion Clinic, saya ingin bertanya tentang layanan klinik.',
  },
  global: {
    ctaBanner: {
      title: 'Siap berkonsultasi?',
      desc:
        'Tim dokter spesialis kami siap memberikan layanan terbaik untuk perjalanan kesehatan dan kehamilan Anda. Jadwalkan kunjungan Anda sekarang.',
      buttonLabel: 'Buat Janji Sekarang',
    },
    testimonials: {
      eyebrow: 'Kata Mereka',
      titleLines: ['Cerita dari', 'kunjungan di Amnion.'],
      desc:
        'Pengalaman singkat dari pasien dan keluarga yang pernah berkonsultasi, mengikuti kelas, atau menjalani perawatan di Amnion Clinic.',
    },
  },
  home: {
    hero: {
      backgroundSrc: '/images/hero-backgrounds/Amnion-Hero-Section.webp',
      backgroundAlt: 'Area resepsionis Amnion Clinic dengan tim front office',
      eyebrow: 'Mother · Child · Wellness',
      titleLines: ['Satu klinik', 'untuk ibu, anak,', 'dan'],
      accent: 'wellness.',
      desc:
        'Pendampingan kehamilan, tumbuh kembang anak, dan wellness yang personal, terkurasi, dan by appointment.',
    },
    marqueeItems: [
      'Obstetri & Ginekologi',
      'Fetal Medicine & NIPT',
      'Tumbuh Kembang Anak',
      'Psikologi Klinis',
      'Prenatal Yoga & Senam',
      'Beauty Aman Bumil & Busui',
      'Infus Vitamin & Stem Cell',
      'Laktasi & MPASI',
    ],
    pillarsHeader: {
      eyebrow: 'Layanan · Tiga Pilar',
      titleLines: ['Dari pra-kehamilan', 'hingga pascamelahirkan.'],
      desc:
        'Dirancang menyeluruh untuk perjalanan keluarga - setiap layanan dikurasi oleh dokter spesialis dan diberikan dalam suasana klinik yang hangat dan personal.',
    },
    pillars: {
      kehamilan: {
        badge: 'Kehamilan',
        title: "Prenatal & Women's Care",
        description:
          'Pendampingan trimester pertama hingga menjelang persalinan dengan tim obgyn dan fetal medicine yang berpengalaman.',
        imageSrc: '/images/nature-view-room.webp',
        items: [
          'Konsultasi Obgyn & USG 2D/4D',
          'Fetal Medicine & NIPT',
          'Prenatal Yoga & Senam Hamil',
          'Konseling Laktasi',
        ],
        linkLabel: 'Lihat layanan kehamilan',
      },
      anak: {
        badge: 'Anak & Keluarga',
        title: 'Child & Family Care',
        description:
          'Tumbuh kembang anak yang sehat dan bahagia, didampingi dokter anak, psikolog, dan terapis yang ramah si kecil.',
        imageSrc: '/images/child-room-full-view.webp',
        items: [
          'Dokter Spesialis Anak',
          'Psikologi Anak & Play Therapy',
          'Newborn Care & Baby Massage',
          'Kelas MPASI & Parenting',
        ],
        linkLabel: 'Lihat layanan anak',
      },
      beauty: {
        badge: 'Beauty & Wellness',
        title: 'Beauty & Wellness Aman',
        description:
          'Treatment kecantikan yang dikurasi dokter - aman untuk bumil dan busui, dengan bahan dan prosedur yang transparan.',
        imageSrc: '/images/lounge3.webp',
        items: [
          'Facial & Skin Booster',
          'Infus Vitamin & IV Therapy',
          'Body Shaping & Vaginal Care',
          'Stem Cell Therapy',
        ],
        linkLabel: 'Lihat layanan beauty',
      },
    },
    ambience: {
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
            'Setiap pasien dilayani dalam ruang tertutup dengan jendela natural light - tanpa antri, tanpa rasa terburu-buru.',
        },
        {
          title: 'Area anak bertema taman',
          desc: 'Pohon, kelinci, dan mural yang membuat anak senang berkunjung - bukan takut ke dokter.',
        },
        {
          title: 'Standar higienis tinggi',
          desc: 'Sterilisasi alat, hand sanitizer di setiap area, dan protokol kebersihan yang dievaluasi rutin.',
        },
      ],
    },
    promoHeader: {
      eyebrow: 'Promo & Pengumuman',
      titleLines: ['Kabar terbaru', 'dari klinik.'],
      desc: 'Acara, kelas, dan penawaran spesial - kartu berjalan otomatis, klik untuk berhenti dan daftar via WhatsApp.',
    },
    classesHeader: {
      eyebrow: 'Kelas & Workshop',
      titleLines: ['Belajar bareng,', 'bertumbuh bareng.'],
      desc:
        'Kelas mingguan dan workshop spesial untuk ibu hamil, ibu menyusui, dan orang tua baru - dipandu langsung oleh dokter dan terapis kami.',
    },
  },
  layanan: {
    hero: {
      backgroundSrc: '/images/lounge-view.webp',
      backgroundAlt: 'Area tunggu anak Amnion Clinic dengan mural pohon dan kursi keluarga',
      eyebrow: 'Layanan · 3 Pilar',
      titleLines: ['Pilih layanan', 'sesuai fase'],
      accent: 'keluarga.',
      desc: 'Mulai dari kontrol kehamilan, kesehatan anak, sampai treatment yang aman untuk ibu aktif.',
    },
    pillarsHeader: {
      eyebrow: 'Tiga Pilar Layanan',
      titleLines: ['Dari pra-kehamilan hingga', 'perawatan diri.'],
      desc:
        'Mulai dari pilar yang paling dekat dengan kebutuhan Anda. Untuk keluhan lintas pilar, tim klinik tetap bisa bantu arahkan saat booking.',
    },
    pillarSummaries: {
      kehamilan: {
        badge: 'Kehamilan',
        title: "Prenatal & Women's Care",
        description:
          'Untuk kontrol kandungan, USG, skrining risiko, persiapan lahiran, dan dukungan menyusui.',
        imageSrc: '/images/nature-view-room.webp',
        items: [
          'Konsultasi obgyn & USG',
          'Fetal medicine, NIPT, vaksin',
          'Yoga, senam, laktasi',
          'Rencana kontrol per trimester',
        ],
        linkLabel: 'Masuk ke pilar kehamilan',
      },
      anak: {
        badge: 'Anak & Keluarga',
        title: 'Child & Family Care',
        description:
          'Untuk anak sakit, imunisasi, tumbuh kembang, psikologi, dan kebutuhan orang tua baru.',
        imageSrc: '/images/child-room-full-view.webp',
        items: [
          'Dokter anak & imunisasi',
          'Tumbuh kembang dan psikologi',
          'Newborn care dan MPASI',
          'Terapi dan stimulasi anak',
        ],
        linkLabel: 'Masuk ke pilar anak',
      },
      beauty: {
        badge: 'Beauty & Wellness',
        title: 'Beauty & Wellness Aman',
        description:
          'Untuk perawatan wajah, tubuh, dan wellness yang dipilih dengan pertimbangan medis.',
        imageSrc: '/images/lounge3.webp',
        items: [
          'Facial bumil dan busui',
          'Skin booster dan infus vitamin',
          'Vaginal care dan body shaping',
          'Treatment ditinjau dokter',
        ],
        linkLabel: 'Masuk ke pilar beauty',
      },
    },
    cta: {
      eyebrow: 'Tidak yakin pilar mana?',
      titleLines: ['Tim kami siap', 'bantu memilih.'],
      desc:
        'Ceritakan fase dan keluhannya. Admin akan bantu arahkan ke layanan, dokter, atau kelas yang paling relevan.',
      primaryLabel: 'Buat Janji',
      secondaryLabel: 'Hubungi Klinik',
    },
  },
  tentang: {
    heroBackgroundSrc: '/images/lounge2.webp',
    heroBackgroundAlt: 'Area lounge Amnion Clinic dengan sofa, jendela besar, dan cahaya alami',
    visionImageSrc: '/images/nature-view-room.webp',
    visionImageAlt: 'Ruang konsultasi Amnion Clinic dengan view alam',
    primaryCtaLabel: 'Jadwalkan Kunjungan',
    secondaryCtaLabel: 'Filosofi Kami',
  },
  services: {
    kehamilan: serviceDetailDefaults(SERVICES.kehamilan),
    anak: serviceDetailDefaults(SERVICES.anak),
    beauty: serviceDetailDefaults(SERVICES.beauty),
  },
  kelas: {
    hero: {
      backgroundSrc: '/images/child-lounge-ambience.webp',
      backgroundAlt: 'Area anak Amnion Clinic untuk aktivitas keluarga dan workshop',
      eyebrow: 'Kelas & Workshop',
      titleLines: ['Kelas kecil,', 'praktik'],
      accent: 'langsung.',
      desc: 'Prenatal yoga, MPASI, laktasi, dan newborn care dalam kelompok kecil yang mudah diikuti.',
    },
    recurringHeader: {
      eyebrow: 'Jadwal Mingguan',
      titleLines: ['Kelas rutin', 'setiap minggu.'],
      desc:
        'Kelas rutin untuk latihan dan persiapan dasar. Slot tetap dikonfirmasi admin agar jumlah peserta tetap terkontrol.',
    },
    allHeader: {
      eyebrow: 'Semua Kelas Aktif',
      titleLines: ['Pilih kelas yang', 'paling kamu butuhkan.'],
      desc:
        'Pilih kelas sesuai fase keluarga. Admin akan mengonfirmasi slot, biaya, dan arahan sebelum hadir.',
    },
    emptyText:
      'Belum ada kelas aktif yang dibuka untuk pendaftaran. Hubungi WhatsApp Amnion untuk cek jadwal terbaru atau kelas privat.',
    cta: {
      eyebrow: 'Tidak menemukan kelas yang cocok?',
      titleLines: ['Kami sering buka', 'kelas private.'],
      desc:
        'Untuk grup kecil, tim Amnion bisa bantu atur topik, tanggal, dan kebutuhan peserta sebelum jadwal dikunci.',
      primaryLabel: 'Hubungi via WhatsApp',
      secondaryLabel: 'Booking Konsultasi',
    },
    questionWaMessage: 'Halo Amnion Clinic, saya ingin bertanya tentang kelas dan workshop yang tersedia.',
    privateWaMessage: 'Halo Amnion Clinic, saya ingin menanyakan kelas private/grup kecil.',
  },
  dokter: {
    hero: {
      backgroundSrc: '/images/room-view-2.webp',
      backgroundAlt: 'Ruang konsultasi dokter Amnion Clinic dengan kursi dan perangkat USG',
      eyebrow: 'Tim Dokter & Terapis',
      titleLines: ['Temui tim', 'yang tepat.'],
      desc:
        'Dokter kandungan, dokter anak, psikolog, konselor laktasi, dan terapis keluarga dengan jadwal by appointment.',
    },
    listHeader: {
      eyebrow: 'Daftar Tim',
      titleLines: ['Pilih dokter atau', 'praktisi.'],
      desc:
        'Lihat fokus layanan dan jadwal praktik awal. Slot final tetap dikonfirmasi admin setelah booking masuk.',
    },
    bookingButtonLabel: 'Booking Sekarang',
    detailHeroEyebrow: 'Profil Dokter',
    detailProfileHeader: {
      eyebrow: 'Profil & Praktik',
      titleLines: ['Layanan yang', 'dapat dipilih.'],
      desc: '',
    },
    detailServiceDesc:
      'Pilih saat booking atau tuliskan di catatan agar admin dapat mencocokkan jadwal.',
    detailNoScheduleText:
      'Jadwal praktik dikonfirmasi langsung oleh admin setelah Anda mengirim booking.',
    detailPrimaryLabel: 'Buat Janji',
    detailSecondaryLabel: 'Semua Dokter',
  },
  blog: {
    hero: {
      backgroundSrc: '/images/lounge3.webp',
      backgroundAlt: 'Ruang tunggu Amnion Clinic dengan sofa dan tanaman indoor',
      eyebrow: 'Blog & Edukasi',
      titleLines: ['Edukasi singkat', 'sebelum kunjungan.'],
      desc:
        'Panduan praktis tentang kehamilan, anak, laktasi, beauty, dan kelas. Untuk keputusan klinis, tetap lanjutkan dengan konsultasi.',
    },
    listHeader: {
      eyebrow: 'Artikel Terbaru',
      titleLines: ['Edukasi singkat', 'untuk keluarga.'],
      desc:
        'Baca sebagai pengantar sebelum bertanya ke dokter atau tim klinik. Keputusan medis tetap perlu disesuaikan dengan kondisi pasien.',
    },
    emptyText:
      'Belum ada artikel yang dipublikasikan. Hubungi tim Amnion jika Anda membutuhkan arahan layanan sebelum konten terbaru tersedia.',
    articleButtonLabel: 'Baca Artikel',
    detailBackgroundSrc: '/images/lounge3.webp',
    detailBackgroundAlt: 'Ruang tunggu Amnion Clinic dengan sofa dan tanaman indoor',
    detailAsideHeader: {
      eyebrow: 'Butuh Arahan?',
      titleLines: ['Konsultasikan', 'langsung.'],
      desc:
        'Gunakan artikel ini sebagai pengantar. Untuk keputusan klinis, bawa pertanyaan Anda ke sesi konsultasi.',
    },
    detailPrimaryLabel: 'Buat Janji',
    detailSecondaryLabel: 'Artikel Lainnya',
  },
  booking: {
    hero: {
      backgroundSrc: '/images/bed-view-ambience.webp',
      backgroundAlt: 'Ruang USG Amnion Clinic untuk kunjungan appointment',
      eyebrow: 'Booking Appointment',
      titleLines: ['Isi form,', 'kami konfirmasi.'],
      desc:
        'Cantumkan layanan, tanggal, dan catatan singkat. Admin akan mengecek slot dokter lalu membalas via WhatsApp.',
    },
    flowHeader: {
      eyebrow: 'Alur Booking',
      titleLines: ['Satu form,', 'lalu kami konfirmasi.'],
      desc:
        'Kirim preferensi Anda lebih dulu. Admin akan mengecek jadwal dokter, ruang, dan arahan kunjungan sebelum mengunci appointment.',
    },
    steps: [
      {
        title: 'Kirim preferensi',
        desc: 'Isi nama, WhatsApp, layanan, tanggal, dan catatan singkat.',
      },
      {
        title: 'Admin cek jadwal',
        desc: 'Kami cocokkan dokter, ruang, dan slot yang tersedia.',
      },
      {
        title: 'Konfirmasi via WA',
        desc: 'Slot final, biaya awal, dan persiapan dikirim lewat WhatsApp.',
      },
      {
        title: 'Datang sesuai appointment',
        desc: 'Kunjungan lebih teratur karena tim sudah menyiapkan kebutuhan Anda.',
      },
    ],
  },
  kontak: {
    hero: {
      backgroundSrc: '/images/Amnion-Clinic-Front-View.webp',
      backgroundAlt: 'Tampak depan Amnion Clinic di Bintaro',
      eyebrow: 'Kontak Klinik',
      titleLines: ['Temukan Amnion', 'di Bintaro.'],
      desc:
        'Hubungi WhatsApp lebih dulu agar tim klinik bisa mengarahkan jadwal dan layanan yang sesuai.',
    },
    header: {
      eyebrow: 'Hubungi Kami',
      titleLines: ['Lokasi, jam,', 'dan kanal resmi.'],
      desc:
        'Untuk kunjungan pertama, hubungi WhatsApp lebih dulu agar tim kami bisa mengarahkan layanan dan jadwal yang sesuai.',
    },
    mapFallbackDesc: 'Gunakan tombol peta untuk membuka navigasi langsung di perangkat Anda.',
    mapButtonLabel: 'Buka di Google Maps',
    whatsappButtonLabel: 'WhatsApp',
    addressLabel: 'Alamat',
    whatsappLabel: 'WhatsApp',
    hoursLabel: 'Jam Operasional',
    instagramLabel: 'Instagram',
    emailLabel: 'Email',
  },
}

export type PublicContentFieldType = 'text' | 'textarea' | 'image' | 'lines' | 'json'

export interface PublicContentField {
  path: string
  label: string
  type?: PublicContentFieldType
  hint?: string
  maxLength?: number
  rows?: number
}

export interface PublicContentSection {
  id: string
  eyebrow: string
  title: string
  fields: PublicContentField[]
}

const SLUG_LABEL: Record<ServiceSlug, string> = {
  kehamilan: 'Kehamilan',
  anak: 'Anak & Keluarga',
  beauty: 'Beauty & Wellness',
}

function heroFields(prefix: string): PublicContentField[] {
  return [
    { path: `${prefix}.eyebrow`, label: 'Eyebrow', maxLength: 100 },
    { path: `${prefix}.titleLines`, label: 'Judul (1 baris per line)', type: 'lines', maxLength: 120 },
    { path: `${prefix}.accent`, label: 'Kata aksen', maxLength: 80 },
    { path: `${prefix}.desc`, label: 'Deskripsi', type: 'textarea', rows: 3, maxLength: 700 },
    { path: `${prefix}.backgroundSrc`, label: 'Foto background', type: 'image', maxLength: 500 },
    { path: `${prefix}.backgroundAlt`, label: 'Alt foto background', type: 'textarea', rows: 2, maxLength: 220 },
  ]
}

function sectionFields(prefix: string): PublicContentField[] {
  return [
    { path: `${prefix}.eyebrow`, label: 'Eyebrow', maxLength: 100 },
    { path: `${prefix}.titleLines`, label: 'Judul (1 baris per line)', type: 'lines', maxLength: 120 },
    { path: `${prefix}.desc`, label: 'Deskripsi', type: 'textarea', rows: 3, maxLength: 700 },
  ]
}

function serviceDetailSections(): PublicContentSection[] {
  return (Object.keys(SERVICES) as ServiceSlug[]).flatMap((slug) => {
    const label = SLUG_LABEL[slug]
    return [
      {
        id: `service-${slug}-hero`,
        eyebrow: `Layanan Detail - ${label}`,
        title: 'Hero & Detail',
        fields: [
          ...heroFields(`services.${slug}.hero`),
          { path: `services.${slug}.heroTrust`, label: 'Hero trust stats (JSON)', type: 'json', rows: 7 },
          ...sectionFields(`services.${slug}.detail`),
        ],
      },
      {
        id: `service-${slug}-subservices`,
        eyebrow: `Layanan Detail - ${label}`,
        title: 'Sub-layanan',
        fields: SERVICES[slug].subServices.flatMap((_, index) => [
          { path: `services.${slug}.subServices.${index}.title`, label: `Sub-layanan ${index + 1} - Judul` },
          {
            path: `services.${slug}.subServices.${index}.description`,
            label: `Sub-layanan ${index + 1} - Deskripsi`,
            type: 'textarea' as const,
            rows: 2,
          },
          { path: `services.${slug}.subServices.${index}.icon`, label: `Sub-layanan ${index + 1} - Icon` },
          {
            path: `services.${slug}.subServices.${index}.imageSrc`,
            label: `Sub-layanan ${index + 1} - Foto`,
            type: 'image' as const,
          },
          {
            path: `services.${slug}.subServices.${index}.imageAlt`,
            label: `Sub-layanan ${index + 1} - Alt foto`,
            type: 'textarea' as const,
            rows: 2,
          },
        ]),
      },
      {
        id: `service-${slug}-facility`,
        eyebrow: `Layanan Detail - ${label}`,
        title: 'Fasilitas',
        fields: [
          ...sectionFields(`services.${slug}.facility`),
          { path: `services.${slug}.facility.imageSrc`, label: 'Foto fasilitas', type: 'image' },
          { path: `services.${slug}.facility.imageAlt`, label: 'Alt foto fasilitas', type: 'textarea', rows: 2 },
          ...SERVICES[slug].facilityFeatures.flatMap((_, index) => [
            { path: `services.${slug}.facility.features.${index}.title`, label: `Fitur ${index + 1} - Judul` },
            {
              path: `services.${slug}.facility.features.${index}.description`,
              label: `Fitur ${index + 1} - Deskripsi`,
              type: 'textarea' as const,
              rows: 2,
            },
            { path: `services.${slug}.facility.features.${index}.icon`, label: `Fitur ${index + 1} - Icon` },
          ]),
        ],
      },
    ]
  })
}

export const PUBLIC_CONTENT_SECTIONS: PublicContentSection[] = [
  {
    id: 'layout',
    eyebrow: 'Global',
    title: 'Navbar, Footer, Chat',
    fields: [
      { path: 'layout.topbarAppointmentLabel', label: 'Label appointment topbar' },
      { path: 'layout.servicesDropdownLabel', label: 'Label dropdown layanan navbar' },
      { path: 'layout.navbarBookingLabel', label: 'Label tombol booking navbar' },
      { path: 'layout.drawerServicesTitle', label: 'Judul drawer layanan' },
      { path: 'layout.drawerNavigationTitle', label: 'Judul drawer navigasi' },
      { path: 'layout.serviceNavLabels.kehamilan', label: 'Nav layanan - Kehamilan' },
      { path: 'layout.serviceNavLabels.anak', label: 'Nav layanan - Anak' },
      { path: 'layout.serviceNavLabels.beauty', label: 'Nav layanan - Beauty' },
      { path: 'layout.serviceNavLabels.kelas', label: 'Nav layanan - Kelas' },
      { path: 'layout.siteNavLabels.tentang', label: 'Nav utama - Tentang' },
      { path: 'layout.siteNavLabels.dokter', label: 'Nav utama - Dokter' },
      { path: 'layout.siteNavLabels.blog', label: 'Nav utama - Blog' },
      { path: 'layout.siteNavLabels.booking', label: 'Nav utama - Booking' },
      { path: 'layout.siteNavLabels.kontak', label: 'Nav utama - Kontak' },
      { path: 'layout.footerBrandDesc', label: 'Deskripsi footer', type: 'textarea', rows: 3 },
      { path: 'layout.footerServicesTitle', label: 'Judul kolom layanan footer' },
      { path: 'layout.footerNavigationTitle', label: 'Judul kolom navigasi footer' },
      { path: 'layout.footerContactTitle', label: 'Judul kolom kontak footer' },
      { path: 'layout.footerPrivacyLabel', label: 'Label kebijakan privasi' },
      { path: 'layout.footerTermsLabel', label: 'Label syarat & ketentuan' },
      { path: 'layout.facebookUrl', label: 'Facebook URL' },
      { path: 'layout.chatFallbackMessage', label: 'Pesan default chat', type: 'textarea', rows: 2 },
    ],
  },
  {
    id: 'global',
    eyebrow: 'Global',
    title: 'CTA & Testimoni',
    fields: [
      { path: 'global.ctaBanner.title', label: 'CTA banner - Judul' },
      { path: 'global.ctaBanner.desc', label: 'CTA banner - Deskripsi', type: 'textarea', rows: 3 },
      { path: 'global.ctaBanner.buttonLabel', label: 'CTA banner - Label tombol' },
      ...sectionFields('global.testimonials'),
    ],
  },
  {
    id: 'home',
    eyebrow: 'Beranda',
    title: 'Hero, Marquee, Section',
    fields: [
      ...heroFields('home.hero'),
      { path: 'home.marqueeItems', label: 'Marquee items (1 item per line)', type: 'lines' },
      ...sectionFields('home.pillarsHeader'),
      ...sectionFields('home.promoHeader'),
      ...sectionFields('home.classesHeader'),
    ],
  },
  {
    id: 'home-pillars',
    eyebrow: 'Beranda',
    title: 'Tiga Pilar Beranda',
    fields: (Object.keys(SERVICES) as ServiceSlug[]).flatMap((slug) => [
      { path: `home.pillars.${slug}.badge`, label: `${SLUG_LABEL[slug]} - Badge` },
      { path: `home.pillars.${slug}.title`, label: `${SLUG_LABEL[slug]} - Judul` },
      { path: `home.pillars.${slug}.description`, label: `${SLUG_LABEL[slug]} - Deskripsi`, type: 'textarea' as const, rows: 2 },
      { path: `home.pillars.${slug}.imageSrc`, label: `${SLUG_LABEL[slug]} - Foto kartu`, type: 'image' as const },
      { path: `home.pillars.${slug}.items`, label: `${SLUG_LABEL[slug]} - Items`, type: 'lines' as const },
      { path: `home.pillars.${slug}.linkLabel`, label: `${SLUG_LABEL[slug]} - Label link` },
    ]),
  },
  {
    id: 'home-ambience',
    eyebrow: 'Beranda',
    title: 'Ambience Gallery',
    fields: [
      ...sectionFields('home.ambience'),
      { path: 'home.ambience.imageBigSrc', label: 'Foto besar', type: 'image' },
      { path: 'home.ambience.imageBigAlt', label: 'Alt foto besar', type: 'textarea', rows: 2 },
      { path: 'home.ambience.imageSmallOneSrc', label: 'Foto kecil 1', type: 'image' },
      { path: 'home.ambience.imageSmallOneAlt', label: 'Alt foto kecil 1', type: 'textarea', rows: 2 },
      { path: 'home.ambience.imageSmallTwoSrc', label: 'Foto kecil 2', type: 'image' },
      { path: 'home.ambience.imageSmallTwoAlt', label: 'Alt foto kecil 2', type: 'textarea', rows: 2 },
      ...[0, 1, 2].flatMap((index) => [
        { path: `home.ambience.features.${index}.title`, label: `Fitur ambience ${index + 1} - Judul` },
        { path: `home.ambience.features.${index}.desc`, label: `Fitur ambience ${index + 1} - Deskripsi`, type: 'textarea' as const, rows: 2 },
      ]),
    ],
  },
  {
    id: 'layanan',
    eyebrow: 'Halaman Layanan',
    title: 'Index Layanan',
    fields: [
      ...heroFields('layanan.hero'),
      ...sectionFields('layanan.pillarsHeader'),
      ...sectionFields('layanan.cta'),
      { path: 'layanan.cta.primaryLabel', label: 'CTA label utama' },
      { path: 'layanan.cta.secondaryLabel', label: 'CTA label kedua' },
      ...(Object.keys(SERVICES) as ServiceSlug[]).flatMap((slug) => [
        { path: `layanan.pillarSummaries.${slug}.description`, label: `${SLUG_LABEL[slug]} - Deskripsi`, type: 'textarea' as const, rows: 2 },
        { path: `layanan.pillarSummaries.${slug}.imageSrc`, label: `${SLUG_LABEL[slug]} - Foto kartu`, type: 'image' as const },
        { path: `layanan.pillarSummaries.${slug}.items`, label: `${SLUG_LABEL[slug]} - Items`, type: 'lines' as const },
        { path: `layanan.pillarSummaries.${slug}.linkLabel`, label: `${SLUG_LABEL[slug]} - Label link` },
      ]),
    ],
  },
  {
    id: 'tentang',
    eyebrow: 'Halaman Tentang Klinik',
    title: 'Foto & Tombol',
    fields: [
      { path: 'tentang.heroBackgroundSrc', label: 'Hero - Foto background', type: 'image' },
      { path: 'tentang.heroBackgroundAlt', label: 'Hero - Alt foto background', type: 'textarea', rows: 2 },
      { path: 'tentang.visionImageSrc', label: 'Visi - Foto', type: 'image' },
      { path: 'tentang.visionImageAlt', label: 'Visi - Alt foto', type: 'textarea', rows: 2 },
      { path: 'tentang.primaryCtaLabel', label: 'Hero - Label tombol utama' },
      { path: 'tentang.secondaryCtaLabel', label: 'Hero - Label tombol kedua' },
    ],
  },
  ...serviceDetailSections(),
  {
    id: 'kelas',
    eyebrow: 'Halaman Kelas',
    title: 'Kelas & Workshop',
    fields: [
      ...heroFields('kelas.hero'),
      ...sectionFields('kelas.recurringHeader'),
      ...sectionFields('kelas.allHeader'),
      { path: 'kelas.emptyText', label: 'Empty state kelas', type: 'textarea', rows: 3 },
      ...sectionFields('kelas.cta'),
      { path: 'kelas.cta.primaryLabel', label: 'CTA label utama' },
      { path: 'kelas.cta.secondaryLabel', label: 'CTA label kedua' },
      { path: 'kelas.questionWaMessage', label: 'Pesan WA tanya kelas', type: 'textarea', rows: 2 },
      { path: 'kelas.privateWaMessage', label: 'Pesan WA kelas private', type: 'textarea', rows: 2 },
    ],
  },
  {
    id: 'dokter',
    eyebrow: 'Halaman Dokter',
    title: 'Dokter & Detail',
    fields: [
      ...heroFields('dokter.hero'),
      ...sectionFields('dokter.listHeader'),
      { path: 'dokter.bookingButtonLabel', label: 'Label tombol booking' },
      { path: 'dokter.detailHeroEyebrow', label: 'Detail - Hero eyebrow' },
      ...sectionFields('dokter.detailProfileHeader'),
      { path: 'dokter.detailServiceDesc', label: 'Detail - Deskripsi item layanan', type: 'textarea', rows: 2 },
      { path: 'dokter.detailNoScheduleText', label: 'Detail - Teks tanpa jadwal', type: 'textarea', rows: 2 },
      { path: 'dokter.detailPrimaryLabel', label: 'Detail - Tombol utama' },
      { path: 'dokter.detailSecondaryLabel', label: 'Detail - Tombol kedua' },
    ],
  },
  {
    id: 'blog',
    eyebrow: 'Halaman Blog',
    title: 'Blog & Detail Artikel',
    fields: [
      ...heroFields('blog.hero'),
      ...sectionFields('blog.listHeader'),
      { path: 'blog.emptyText', label: 'Empty state blog', type: 'textarea', rows: 3 },
      { path: 'blog.articleButtonLabel', label: 'Label tombol artikel' },
      { path: 'blog.detailBackgroundSrc', label: 'Detail - Background', type: 'image' },
      { path: 'blog.detailBackgroundAlt', label: 'Detail - Alt background', type: 'textarea', rows: 2 },
      ...sectionFields('blog.detailAsideHeader'),
      { path: 'blog.detailPrimaryLabel', label: 'Detail - Tombol utama' },
      { path: 'blog.detailSecondaryLabel', label: 'Detail - Tombol kedua' },
    ],
  },
  {
    id: 'booking',
    eyebrow: 'Halaman Booking',
    title: 'Booking',
    fields: [
      ...heroFields('booking.hero'),
      ...sectionFields('booking.flowHeader'),
      ...[0, 1, 2, 3].flatMap((index) => [
        { path: `booking.steps.${index}.title`, label: `Step ${index + 1} - Judul` },
        { path: `booking.steps.${index}.desc`, label: `Step ${index + 1} - Deskripsi`, type: 'textarea' as const, rows: 2 },
      ]),
    ],
  },
  {
    id: 'kontak',
    eyebrow: 'Halaman Kontak',
    title: 'Kontak',
    fields: [
      ...heroFields('kontak.hero'),
      ...sectionFields('kontak.header'),
      { path: 'kontak.mapFallbackDesc', label: 'Deskripsi fallback peta', type: 'textarea', rows: 2 },
      { path: 'kontak.mapButtonLabel', label: 'Label tombol peta' },
      { path: 'kontak.whatsappButtonLabel', label: 'Label tombol WhatsApp' },
      { path: 'kontak.addressLabel', label: 'Label alamat' },
      { path: 'kontak.whatsappLabel', label: 'Label WhatsApp' },
      { path: 'kontak.hoursLabel', label: 'Label jam operasional' },
      { path: 'kontak.instagramLabel', label: 'Label Instagram' },
      { path: 'kontak.emailLabel', label: 'Label email' },
    ],
  },
]
