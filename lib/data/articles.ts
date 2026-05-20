import type { ServiceTone } from '@/lib/data/services'

export interface ArticleItem {
  slug: string
  title: string
  excerpt: string
  category: string
  tone: ServiceTone
  readTime: string
  publishedAt: string
  heroImage: { src: string; alt: string }
  cardImage: { src: string; alt: string }
  content: string[]
}

export const ARTICLES: ArticleItem[] = [
  {
    slug: 'persiapan-kunjungan-obgyn-pertama',
    title: 'Persiapan Kunjungan Obgyn Pertama',
    excerpt:
      'Hal sederhana yang bisa disiapkan sebelum konsultasi kandungan pertama agar sesi bersama dokter lebih terarah.',
    category: 'Kehamilan',
    tone: 'rose',
    readTime: '4 menit',
    publishedAt: '2026-05-17',
    heroImage: {
      src: '/images/bed-view.webp',
      alt: 'Ruang pemeriksaan kandungan Amnion Clinic',
    },
    cardImage: {
      src: '/images/bed-view-ambience.webp',
      alt: 'Ruang pemeriksaan kandungan Amnion Clinic',
    },
    content: [
      'Kunjungan pertama ke dokter kandungan biasanya berisi penggalian riwayat kesehatan, keluhan utama, dan pemeriksaan awal. Membawa catatan siklus menstruasi, obat atau vitamin yang sedang dikonsumsi, serta riwayat kesehatan keluarga dapat membantu dokter membaca konteks dengan lebih baik.',
      'Jika sudah memiliki hasil pemeriksaan sebelumnya, bawa dokumen tersebut agar dokter tidak perlu mengulang informasi yang sama. Pasangan atau anggota keluarga inti juga boleh mendampingi bila pasien merasa lebih nyaman.',
      'Untuk keluhan yang terasa mendesak, jangan menunggu jadwal rutin. Hubungi klinik agar tim dapat membantu menentukan jalur kunjungan yang tepat.',
    ],
  },
  {
    slug: 'membuat-anak-nyaman-ke-klinik',
    title: 'Membuat Anak Lebih Nyaman Saat ke Klinik',
    excerpt:
      'Cara sederhana membantu anak merasa aman sebelum pemeriksaan dokter anak atau imunisasi.',
    category: 'Anak',
    tone: 'sage',
    readTime: '3 menit',
    publishedAt: '2026-05-17',
    heroImage: {
      src: '/images/child-lounge.webp',
      alt: 'Lounge anak Amnion Clinic',
    },
    cardImage: {
      src: '/images/child-lounge-ambience.webp',
      alt: 'Lounge anak Amnion Clinic',
    },
    content: [
      'Anak sering merasa khawatir karena belum tahu apa yang akan terjadi. Orang tua bisa menjelaskan kunjungan dengan kalimat singkat, jujur, dan tenang. Hindari menakut-nakuti atau menjanjikan bahwa tidak akan ada rasa tidak nyaman sama sekali.',
      'Bawa benda kecil yang membuat anak merasa familiar, seperti mainan, buku, atau selimut favorit. Datang sedikit lebih awal juga memberi anak waktu beradaptasi dengan ruang tunggu.',
      'Setelah pemeriksaan, validasi perasaan anak dan beri apresiasi atas keberaniannya. Pengalaman positif yang berulang membantu kunjungan berikutnya terasa lebih mudah.',
    ],
  },
  {
    slug: 'prenatal-yoga-untuk-trimester-akhir',
    title: 'Prenatal Yoga untuk Trimester Akhir',
    excerpt:
      'Gambaran manfaat kelas prenatal yoga dan kapan ibu hamil sebaiknya berkonsultasi dulu sebelum ikut.',
    category: 'Kelas',
    tone: 'rose',
    readTime: '4 menit',
    publishedAt: '2026-05-17',
    heroImage: {
      src: '/images/yoga-class.webp',
      alt: 'Kelas prenatal yoga Amnion Clinic',
    },
    cardImage: {
      src: '/images/pediatric-room-ambience.webp',
      alt: 'Ruang kelas dan konsultasi anak Amnion Clinic',
    },
    content: [
      'Prenatal yoga membantu tubuh tetap aktif dengan gerakan yang lebih lembut dan terarah. Fokus kelas biasanya meliputi napas, mobilitas panggul, peregangan ringan, dan relaksasi.',
      'Ibu hamil dengan keluhan tertentu, riwayat perdarahan, kontraksi dini, tekanan darah tinggi, atau kondisi medis khusus sebaiknya berkonsultasi dengan dokter sebelum mengikuti kelas.',
      'Di Amnion Clinic, kelas dirancang dalam kelompok kecil agar instruktur dapat memperhatikan kenyamanan dan batas tubuh masing-masing peserta.',
    ],
  },
  {
    slug: 'beauty-treatment-aman-untuk-busui',
    title: 'Memilih Beauty Treatment Saat Menyusui',
    excerpt:
      'Prinsip memilih treatment yang lebih aman untuk ibu menyusui dan pertanyaan yang perlu diajukan sebelum tindakan.',
    category: 'Beauty & Wellness',
    tone: 'champagne',
    readTime: '5 menit',
    publishedAt: '2026-05-17',
    heroImage: {
      src: '/images/nature-view-room.webp',
      alt: 'Ruang treatment Amnion Clinic',
    },
    cardImage: {
      src: '/images/nature-view-ambience.webp',
      alt: 'Ruang treatment Amnion Clinic',
    },
    content: [
      'Saat menyusui, penting untuk memahami kandungan produk dan jenis tindakan yang akan dilakukan. Tidak semua treatment perlu dihindari, tetapi keputusan sebaiknya dibuat setelah konsultasi dengan tenaga medis.',
      'Tanyakan kandungan aktif, kemungkinan efek samping, kebutuhan jeda menyusui, dan apakah ada alternatif yang lebih konservatif. Treatment yang baik selalu dimulai dari penjelasan yang transparan.',
      'Amnion Clinic mengkurasi layanan beauty dan wellness dengan pendekatan medis agar pasien dapat merawat diri tanpa mengabaikan keamanan ibu dan bayi.',
    ],
  },
]

export function getArticleBySlug(slug: string) {
  return ARTICLES.find((article) => article.slug === slug)
}
