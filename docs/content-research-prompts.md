# Content Research Prompts — Amnion Clinic

Prompt terstruktur untuk AI research agent (Claude, Perplexity, ChatGPT dengan web search, atau agent custom). Setiap prompt fokus pada satu jenis konten dan menghasilkan output dalam format yang langsung bisa di-paste ke admin panel.

---

## Cara Pakai

1. **Selalu mulai dengan blok `[CONTEXT]`** di bawah — paste sebagai system prompt atau pesan pertama
2. **Pilih prompt yang sesuai** (Prompt 1–6) — paste sebagai pesan kedua
3. **Tunggu output** — semua field sudah cocok dengan schema admin panel
4. **Verifikasi** sebelum publish — terutama yang ditandai `[PERLU KONFIRMASI]`

> Tip: untuk hasil terbaik, gunakan agent yang punya **web search aktif**. Tanpa web search, hasil akan kurang faktual.

---

## [CONTEXT] — Paste pertama, sekali per sesi

```
Anda membantu saya mengisi konten untuk website Amnion Clinic — sebuah
klinik premium mother, child & wellness di Bintaro Sektor 9, Tangerang
Selatan, Indonesia.

INFORMASI KLINIK:
- Founder: dr. M. Charnaen Ibrahim, Sp.OG
- Instagram: @amnion.clinic (https://instagram.com/amnion.clinic)
- Alamat: Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan
- WhatsApp: 0877-7810-8320
- Model: by appointment only
- Jam: Sen–Jum 09.00–21.00 | Sab–Min 09.00–15.00

3 PILAR LAYANAN:
1. KEHAMILAN — Konsultasi Obgyn, USG 2D/4D, NIPT, Fetal Medicine,
   Vaksin Kehamilan, Prenatal Yoga, Senam Hamil, Konselor Laktasi,
   Pasang IUD
2. ANAK — Dokter Spesialis Anak (DSA), Imunisasi, Psikologi Anak,
   Play Therapy, Baby Massage, Newborn Care homecare, Workshop MPASI,
   Konseling Tumbuh Kembang
3. BEAUTY_WELLNESS — Facial Aman Bumil/Busui, Chemical Peeling,
   Botox/PRP, Vaginal Wash/Care, Infus Vitamin/Skin Booster,
   Body Shaping, Stem Cell Therapy, Spa Ibu Hamil

DOKTER YANG SUDAH TERIDENTIFIKASI:
- dr. M. Charnaen Ibrahim, Sp.OG — Founder, juga praktik di RS Pondok
  Indah-Bintaro
- dr. Dhimas Naufal, Sp.A — Dokter Spesialis Anak
- dr. Kartika Ramadhayani, Sp.OG — Dokter Kandungan

(Total seharusnya ada ~8 dokter, sisanya belum teridentifikasi.)

GAYA BAHASA & TONE:
- Bahasa Indonesia formal tapi hangat (bukan korporat kaku)
- Tone: premium, profesional, empati pada ibu & keluarga muda
- Jangan pakai bahasa medis yang terlalu teknis — sasaran adalah ibu
  hamil & orang tua awam
- Hindari hiperbola ("terbaik di Indonesia") — pakai bukti spesifik
- ZERO emoji
- ZERO italic (italic dilarang di brand)

ATURAN KRITIS — WAJIB DIPATUHI:
1. JANGAN halusinasi. Kalau tidak yakin, tandai dengan
   "[PERLU KONFIRMASI: alasan singkat]"
2. SETIAP klaim faktual (harga, jadwal, kredensial dokter, statistik
   medis) wajib disertai sumber URL
3. Untuk klaim medis, hanya gunakan sumber kredibel: Kemenkes RI,
   IDAI, POGI, WHO, jurnal peer-reviewed, atau RS terpercaya
4. JANGAN bikin nama dokter, jadwal, atau harga fiksi
5. Output dalam JSON yang valid kecuali diminta lain

Konfirmasi kalau Anda memahami konteks ini, lalu tunggu task spesifik.
```

---

## Prompt 1 — Profil 8 Dokter

```
TASK: Riset dan susun profil 8 dokter di Amnion Clinic.

LANGKAH:
1. Buka Instagram @amnion.clinic — scroll 50 post terbaru. Catat semua
   nama dokter yang di-tag atau disebut di caption.
2. Untuk masing-masing nama, cari:
   - LinkedIn (https://linkedin.com/in/...)
   - Profil di situs RS partner (RS Pondok Indah, RS Pertamina, dll)
   - Google Scholar (publikasi)
   - Direktori dokter resmi (alodokter.com, halodoc.com, klikdokter.com)
3. Khusus dr. M. Charnaen Ibrahim, Sp.OG — cari profil lengkap di RS
   Pondok Indah-Bintaro.

UNTUK SETIAP DOKTER, KELUARKAN:

{
  "slug": "dr-nama-belakang",  // kebab-case
  "name": "dr. Nama Lengkap",
  "title": "Sp.OG | Sp.A | dst",
  "specialization": "Deskripsi singkat (mis. 'Dokter Spesialis Kandungan & Kebidanan')",
  "pilar": "KEHAMILAN | ANAK | BEAUTY_WELLNESS",
  "specType": "OBGYN | LAKTASI_BIDAN | DOKTER_ANAK | PSIKOLOG_TERAPIS | ESTETIKA_DERMATO | WELLNESS_NUTRISI",
  "bio": "3–4 kalimat (~200–280 karakter). Highlight: pendidikan utama, tahun pengalaman, fokus klinis (subspesialisasi), RS partner aktif, sertifikasi penting. Tulis dalam kalimat mengalir, bukan list.",
  "education": ["S1 FK Universitas Indonesia (2008)", "Spesialis Kandungan UI (2014)"],  // opsional
  "experienceYears": 12,  // angka, opsional
  "otherPractice": "RS Pondok Indah-Bintaro",  // opsional
  "sources": ["https://...", "https://..."],
  "confidence": "high | medium | low"
}

KALAU TIDAK KETEMU INFO:
- Tandai field dengan "[PERLU KONFIRMASI: alasan]"
- JANGAN isi dengan placeholder generik
- JANGAN buat nama dokter dari nol — kalau tidak ketemu di Instagram,
  bilang saja "Hanya ditemukan X dokter dari riset, sisanya perlu
  dikonfirmasi langsung ke klinik."

OUTPUT: JSON array berisi 1 object per dokter, dibuka dengan komentar
ringkasan: berapa dokter yang ketemu, berapa yang masih perlu konfirmasi.
```

---

## Prompt 2 — Deskripsi Layanan & Konten Pilar

```
TASK: Tulis deskripsi untuk semua sub-layanan di 3 pilar Amnion Clinic.

SETIAP SUB-LAYANAN PERLU:
- title: nama layanan (mis. "USG 2D & 4D")
- shortDesc: 1 kalimat untuk card (~80 karakter)
- description: 2 paragraf untuk hero halaman layanan (~120 kata)
- content: HTML rich-text 400–600 kata untuk halaman detail.
  Strukturnya:
    <h2>Apa itu [Layanan]?</h2>
    <p>...</p>
    <h2>Kapan Anda Membutuhkannya?</h2>
    <ul><li>...</li></ul>
    <h2>Bagaimana Prosedurnya di Amnion?</h2>
    <p>...</p>
    <h2>Yang Perlu Disiapkan</h2>
    <ul><li>...</li></ul>
  Tag HTML yang DIIZINKAN: p, h2, h3, strong, ul, ol, li, br
  (Tidak boleh: em, i, blockquote, span, div, img)

PILAR & SUB-LAYANAN YANG HARUS DICOVER:

KEHAMILAN:
- Konsultasi Obgyn
- USG 2D / 4D
- NIPT (Non-Invasive Prenatal Test)
- Fetal Medicine
- Vaksin Kehamilan (TT, Influenza, dll)
- Prenatal Yoga
- Senam Hamil
- Konselor Laktasi
- Pasang IUD / KB

ANAK:
- Konsultasi DSA (Dokter Spesialis Anak)
- Imunisasi Lengkap (sebutkan jenis vaksin sesuai IDAI)
- Psikologi Anak
- Play Therapy
- Baby Massage
- Newborn Care (homecare 7 hari)
- Konseling Tumbuh Kembang
- Workshop MPASI

BEAUTY_WELLNESS:
- Facial Aman untuk Bumil & Busui
- Chemical Peeling
- Botox / PRP Treatment
- Vaginal Wash / Vaginal Care
- Infus Vitamin / Skin Booster
- Body Shaping / Proportional Body Injection
- Stem Cell Therapy
- Spa Ibu Hamil & Bayi

REFERENSI WAJIB UNTUK KONTEN MEDIS:
- IDAI (https://idai.or.id) untuk semua layanan anak
- POGI (https://pogi.or.id) untuk kandungan
- PERDOSKI untuk beauty/dermato
- Kemenkes RI untuk imunisasi

KETIKA MENULIS:
- Jangan promosi berlebihan ("terbaik", "terlengkap") — fakta yg bicara
- Jangan kasih medical advice spesifik (mis. dosis obat) — selalu arahkan
  ke konsultasi dengan dokter
- Sertakan disclaimer di bawah konten:
  "Informasi di atas bersifat edukasi umum. Konsultasi langsung dengan
  dokter Amnion untuk evaluasi sesuai kondisi Anda."

OUTPUT: JSON array, satu object per sub-layanan.
```

---

## Prompt 3 — Benchmark Harga Layanan di Indonesia

```
TASK: Riset harga pasar untuk semua layanan medis di Amnion Clinic supaya
saya tahu range wajar sebelum konfirmasi ke klinik.

SUMBER YANG VALID:
- Aplikasi medis Indonesia: Halodoc, Alodokter, KlikDokter, SehatQ
- Website RS premium di Jakarta-Tangerang: RS Pondok Indah, RS Premier
  Bintaro, RS Bunda, Mayapada Hospital
- Website klinik kompetitor: Brawijaya Clinic, RS Pluit, Diah Sapta
- Forum/grup parenting (kalau memang ada thread harga eksplisit)

UNTUK SETIAP LAYANAN, CARI:

{
  "service": "USG 2D / 4D",
  "marketRangeIDR": { "min": 350000, "max": 850000, "median": 500000 },
  "premiumSegmentIDR": { "min": 500000, "max": 1200000 },
  "amnionCLAUDEmd": null,  // harga yg sudah ada di CLAUDE.md kalau ada
  "notes": "Range 4D biasanya 30–50% lebih mahal dari 2D",
  "sources": [
    {"url": "https://...", "place": "RS Pondok Indah-Bintaro", "price": "Rp 650.000"},
    {"url": "https://...", "place": "Halodoc", "price": "Rp 450.000–800.000"}
  ]
}

LAYANAN YANG PERLU DI-RISET (lengkap):
[salin daftar dari Prompt 2 di atas]

HARGA YANG SUDAH ADA DI CLAUDE.MD (tinggal verifikasi apakah masih wajar):
- NIPT: Rp 2.128.000
- Konselor Laktasi: Rp 633.080
- Pasang IUD: Rp 1.125.712
- Prenatal Yoga: Rp 50.000/sesi
- Newborn Care 7 hari: Rp 1.223.600

OUTPUT: JSON array. Tambahkan summary di akhir:
- Mana layanan yang Amnion sudah price-competitive
- Mana yang underpriced (bisa naik)
- Mana yang overpriced (perlu turun)
- Mana yang sulit benchmark karena niche

CATATAN: harga klinik premium di Bintaro biasanya 1.3–1.8x harga RS
publik untuk layanan yang sama — wajar karena segmen.
```

---

## Prompt 4 — Konten Halaman "Tentang Klinik"

```
TASK: Draft konten halaman /tentang-klinik berdasarkan riset publik
tentang Amnion Clinic + best practice klinik premium serupa.

LANGKAH:
1. Baca 30 post Instagram @amnion.clinic terbaru. Identifikasi tema yang
   sering muncul (mis. "aman untuk bumil", "ramah anak", "personal care").
2. Cari interview/feature dr. M. Charnaen Ibrahim di media online
   (tirto, kompas health, fimela, dll).
3. Bandingkan dengan 2–3 klinik premium Jakarta (Brawijaya, Bunda, Bamed)
   untuk ide angle differentiating.

OUTPUT — JSON yang cocok untuk AboutPage:

{
  "heroEyebrow": "Tentang Amnion Clinic",  // 30-50 karakter
  "heroTitleLine1": "Mendampingi keluarga",  // 25-40 karakter
  "heroTitleLine2": "dengan kehangatan",     // 25-40 karakter
  "heroTitleAccent": "yang sesungguhnya.",   // 15-30 karakter (warna brand)
  "heroDesc": "1 paragraf 40-60 kata yang merangkum: kapan didirikan, oleh siapa, untuk siapa, dan apa yang membedakan.",

  "trustStats": [
    { "value": "8+", "label": "Dokter Spesialis" },
    { "value": "5", "label": "Pilar Layanan" },
    { "value": "1000+", "label": "Keluarga Terpercaya" },
    { "value": "24/7", "label": "WhatsApp Support" }
  ],

  "philosophyEyebrow": "Filosofi Kami",
  "philosophyTitleLine1": "Empat nilai yang",
  "philosophyTitleLine2": "kami pegang erat.",
  "philosophyDesc": "1 paragraf 35-50 kata yang menyiapkan pembaca untuk 4 item di bawah.",
  "philosophyItems": [
    {
      "iconKey": "Heart",
      "title": "Premium yet Personal",
      "desc": "2 kalimat ~150 karakter. Jelaskan APA yg dilakukan, bukan klaim."
    },
    // 3 item lain...
  ],

  "visionEyebrow": "Visi 5 Tahun",
  "visionTitleLine1": "Klinik keluarga",
  "visionTitleLine2": "yang dipercaya generasi.",
  "visionDesc": "Paragraf 40-60 kata tentang arah jangka panjang.",
  "visionFeatures": [
    { "iconKey": "Stethoscope", "title": "...", "desc": "..." },
    // 3 features
  ]
}

ICONKEY YANG TERSEDIA: Heart, Stethoscope, Sparkle, ShieldCheck, Users,
Baby, FlowerLotus, HandHeart, House, Star

KETIKA MENULIS:
- Hindari klise medis ("perawatan terbaik", "dokter terbaik")
- Pakai bahasa yang ibu hamil 30 tahunan bisa related ("kami tahu
  kekhawatiran trimester pertama itu nyata")
- Setiap value/philosophy harus dijelaskan APA wujud konkretnya di
  klinik, bukan cuma kata abstrak
```

---

## Prompt 5 — Draft 5 Artikel Blog SEO-Friendly

```
TASK: Tulis 5 artikel blog penuh untuk Amnion Clinic, ditujukan untuk
SEO ranking di Google Indonesia + memberikan value nyata ke pembaca.

PERSONA PEMBACA:
- Wanita 25–38 tahun, pendidikan S1+, tinggal di Jabodetabek
- Ibu hamil trimester 1–3 ATAU ibu baru dengan bayi 0–2 tahun
- Sosial-ekonomi menengah-atas
- Sudah cek Google, sekarang verifikasi ke klinik terpercaya

5 TOPIK YANG DIWAJIBKAN (sudah disurvey SEO-friendly):

1. "Kapan Mulai Prenatal Yoga? Panduan per Trimester"
   Category: KEHAMILAN
2. "USG 2D, 3D, 4D, dan Fetal Medicine — Bedanya Apa & Kapan Butuh?"
   Category: KEHAMILAN
3. "Jadwal Vaksin Anak Lengkap 2026 (IDAI Update Terbaru)"
   Category: ANAK
4. "Skincare Aman untuk Ibu Hamil: 5 Bahan Boleh, 5 Bahan Wajib Hindari"
   Category: BEAUTY
5. "MPASI Tanpa Drama: 7 Alasan Anak Tolak Makan & Cara Mengatasinya"
   Category: ANAK

UNTUK SETIAP ARTIKEL:

{
  "slug": "kapan-mulai-prenatal-yoga-panduan-trimester",
  "title": "Judul (60-65 karakter, SEO-optimized)",
  "excerpt": "1-2 kalimat (~150 karakter) untuk meta description & card",
  "category": "KEHAMILAN | ANAK | NUTRISI | BEAUTY | WELLNESS | PARENTING",
  "coverImageBrief": "Deskripsi cover image ideal supaya admin bisa
    cari/generate (mis. 'Ibu hamil sedang prenatal yoga, suasana tenang,
    background pastel')",
  "content": "HTML 800-1200 kata. Struktur:
    <p>Lead paragraph yang langsung menjawab pertanyaan inti.</p>
    <h2>Sub-heading 1</h2>
    <p>...</p>
    <ul><li>...</li></ul>
    <h2>Sub-heading 2</h2>
    <p>...</p>
    <h2>Konsultasikan Langsung dengan Dokter Anda</h2>
    <p>CTA halus arahkan ke booking Amnion Clinic. Sebut bahwa di Amnion
    ada [layanan terkait artikel ini].</p>",
  "keywords": ["prenatal yoga jakarta", "yoga ibu hamil bintaro", ...],
  "sources": [
    { "url": "https://idai.or.id/...", "claim": "Vaksin DPT-Hib usia 2-4-6 bulan" },
    ...
  ]
}

ATURAN PENULISAN:
- Setiap klaim medis WAJIB ada sumber (IDAI/POGI/WHO/Kemenkes)
- Tag HTML allowed: p, h2, h3, strong, ul, ol, li, br
- Tidak boleh em/i/blockquote (zero-italic rule)
- Setiap artikel berakhir dengan CTA halus ke /booking
- Disclaimer akhir: "Artikel ini untuk edukasi. Konsultasi dokter Anda
  untuk evaluasi personal."
- Tone: hangat, otoritatif tapi tidak menggurui

JANGAN:
- Bikin angka statistik fiksi
- Janjikan outcome medis ("pasti aman", "100% berhasil")
- Sebut brand kompetitor
- Pakai bahasa clickbait
```

---

## Prompt 6 — Knowledge Base untuk Chatbot

```
TASK: Susun 30 entry FAQ untuk knowledge base chatbot Amnion Clinic.

LANGKAH:
1. Riset 20 pertanyaan paling sering di DM Instagram klinik kandungan
   premium di Jakarta. Sumber: post Q&A klinik lain, forum female daily,
   theasianparent, mommiesdaily.
2. Tambahkan 10 pertanyaan operasional spesifik Amnion (lokasi, parkir,
   cara booking, dll).

DISTRIBUSI KATEGORI (target):
- LAYANAN: 8 pertanyaan
- DOKTER: 4 pertanyaan
- KELAS: 3 pertanyaan
- BOOKING: 5 pertanyaan
- LOKASI: 4 pertanyaan
- HARGA: 4 pertanyaan
- UMUM: 2 pertanyaan

UNTUK SETIAP ENTRY:

{
  "category": "LAYANAN | DOKTER | KELAS | BOOKING | LOKASI | HARGA | UMUM",
  "question": "Pertanyaan persis seperti yang diketik pasien (~50-100 karakter, bahasa kasual)",
  "answer": "Jawaban 2-4 kalimat (~200-400 karakter). Langsung to-the-point,
   tidak basa-basi. Kalau ada angka pasti, sebutkan. Kalau perlu konfirmasi
   manual, arahkan: 'Tim kami akan konfirmasi via WhatsApp.'",
  "displayOrder": 1  // urutan tampil dalam kategori
}

CONTOH OUTPUT:
{
  "category": "BOOKING",
  "question": "Bisa booking via WhatsApp atau harus via website?",
  "answer": "Keduanya bisa. Booking via website /booking lebih cepat karena Anda bisa pilih dokter & jadwal langsung. Booking via WhatsApp 0877-7810-8320 juga OK kalau Anda butuh diskusi dulu. Konfirmasi appointment akan dikirim via WhatsApp dalam 1x24 jam.",
  "displayOrder": 1
}

PERTANYAAN YANG WAJIB DICOVER (sebagai minimum):
- Apakah klinik buka hari Minggu?
- Apakah perlu janji sebelum datang?
- Apakah menerima asuransi? Asuransi apa saja?
- Apakah ada layanan homecare?
- Berapa lama hasil USG keluar?
- Apakah suami boleh ikut masuk ruangan USG?
- Bisakah cek harga sebelum booking?
- Bagaimana cara ke klinik kalau naik MRT/KRL?
- Apakah ada area parkir?
- Apakah ada ruang menyusui?
- Apakah anak boleh dibawa saat konsultasi ibu?
- Bisakah konsul online?
- Bagaimana kalau saya butuh resep ulang?
- Apa beda Amnion dengan RS pada umumnya?
- Apakah dokter di sini juga praktik di RS lain?

ATURAN:
- Jawaban dalam bahasa Indonesia kasual tapi profesional (seperti chat WA)
- Jangan over-promise. Kalau tidak yakin, jawab "Tim kami akan
  konfirmasi via WhatsApp."
- Jangan bikin info yang belum dikonfirmasi klinik (mis. asuransi spesifik,
  parkir mobil berapa slot)
- Tandai jawaban tentatif dengan suffix "[PERLU KONFIRMASI KLINIK]"
```

---

## Appendix — Field Reference (matches DB schema)

Format output JSON yang dihasilkan agent bisa langsung di-import via admin
panel atau via Prisma seed. Field & tipe sesuai dengan `prisma/schema.prisma`.

| Model | Required fields |
|-------|-----------------|
| Doctor | slug, name, title, specialization, pilar, specType, bio |
| Service | slug, pilar, title, description, content (HTML), iconName |
| Article | slug, title, excerpt, content (HTML), category |
| Testimonial | name, content (rating default 5) |
| Promo | title, caption, waMessage |
| ChatbotKnowledge | category, question, answer |

Enum values:
- `Pilar`: KEHAMILAN, ANAK, BEAUTY_WELLNESS
- `SpecType`: OBGYN, LAKTASI_BIDAN, DOKTER_ANAK, PSIKOLOG_TERAPIS, ESTETIKA_DERMATO, WELLNESS_NUTRISI
- `ArticleCategory`: KEHAMILAN, ANAK, NUTRISI, BEAUTY, WELLNESS, PARENTING
- `ChatbotCategory`: LAYANAN, DOKTER, KELAS, BOOKING, LOKASI, HARGA, UMUM

---

## Workflow Rekomendasi

1. **Hari 1 — Riset paralel:** jalankan Prompt 1 + Prompt 3 di dua tab agent.
   Output langsung pakai untuk verifikasi dengan klinik.
2. **Hari 2 — Konten authority:** jalankan Prompt 2 + Prompt 4.
3. **Hari 3 — SEO content:** jalankan Prompt 5 (5 artikel sekaligus). Review.
4. **Hari 4 — Polish:** jalankan Prompt 6 (chatbot).
5. **Hari 5 — Manual content:** hal yang AI tidak bisa bantu (testimoni
   pasien dengan izin, foto dokter, promo aktif).

Total estimasi: **1 minggu** dari empty database ke launch-ready content.
