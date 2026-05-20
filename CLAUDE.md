# CLAUDE.md — Amnion Clinic Website

> Implementation guide for Claude Code. Read this entire file before touching any code.
> Last updated: 2026-05-20

---

## Project Overview

Website resmi **Amnion Clinic** — klinik premium mother, child & wellness di Bintaro Sektor 9, Tangerang Selatan. Dibangun sebagai hadiah untuk dokter kandungan pemilik klinik, oleh suami pasiennya.

**Tujuan utama website:**
1. Landing page informatif yang merepresentasikan klinik secara premium
2. Konversi pengunjung ke booking appointment atau WhatsApp
3. Admin panel untuk mengelola seluruh konten secara mandiri
4. Inject point untuk AI chatbot 24 jam (sistem terpisah, sudah disiapkan oleh developer)

---

## Stack & Architecture

```
Framework   : Next.js 14 — App Router (monorepo, bukan separated backend)
Language    : TypeScript strict
Styling     : Vanilla CSS — CSS Modules + Design System Variables (globals.css)
Icons       : Phosphor Icons (@phosphor-icons/react) — weight Light/Regular
Animation   : Framer Motion
Database    : PostgreSQL via Prisma ORM
Auth        : JWT stored in HttpOnly cookie — bukan localStorage
Deployment  : VPS self-hosted — Nginx reverse proxy + PM2
```

**Tidak menggunakan:**
- Tailwind CSS (dilarang — gunakan CSS Modules + custom properties)
- localStorage/sessionStorage untuk auth
- Emoji di UI manapun (gunakan Phosphor Icons)
- font-style italic (dilarang global)
- Tombol atau link publik ke `/admin/login`

---

## Folder Structure

Ikuti struktur ini secara ketat. Jangan membuat folder baru di luar struktur ini tanpa diskusi.

```
amnion-clinic/
├── app/
│   ├── (public)/                    # Route group — public website
│   │   ├── layout.tsx               # Navbar + Footer + ChatWidget
│   │   ├── page.tsx                 # / — Beranda
│   │   ├── layanan/
│   │   │   ├── page.tsx             # /layanan
│   │   │   └── [slug]/page.tsx      # /layanan/kehamilan | /layanan/anak | /layanan/beauty
│   │   ├── dokter/
│   │   │   ├── page.tsx             # /dokter
│   │   │   └── [slug]/page.tsx      # /dokter/[nama-dokter]
│   │   ├── kelas/page.tsx           # /kelas
│   │   ├── booking/page.tsx         # /booking
│   │   ├── blog/
│   │   │   ├── page.tsx             # /blog
│   │   │   └── [slug]/page.tsx      # /blog/[judul]
│   │   └── kontak/page.tsx          # /kontak
│   ├── admin/                       # Admin panel — auth protected
│   │   ├── login/                   # /admin/login — TIDAK ada link publik ke sini
│   │   │   ├── page.tsx
│   │   │   └── LoginForm.tsx
│   │   └── (panel)/                 # Route group — semua sub-halaman admin (di-protect middleware)
│   │       ├── layout.tsx           # AdminShellChrome (Sidebar + TopBar + mobile drawer)
│   │       ├── dashboard/page.tsx
│   │       ├── booking/             # list + detail + actions
│   │       ├── promo/               # CRUD promo + PromoForm
│   │       ├── tentang/             # single-page edit (TentangForm)
│   │       ├── dokter/              # CRUD dokter + DoctorForm
│   │       ├── layanan/             # edit konten 3 pilar
│   │       ├── kelas/               # CRUD kelas + ClassForm
│   │       ├── blog/                # CRUD artikel + BlogForm
│   │       ├── testimoni/           # CRUD testimoni + TestimonialForm
│   │       └── settings/page.tsx
│   └── api/
│       ├── about/route.ts
│       ├── auth/{login,logout,me}/route.ts
│       ├── blog/route.ts
│       ├── blog/[slug]/route.ts
│       ├── booking/route.ts
│       ├── booking/[id]/route.ts
│       ├── chatbot/knowledge/route.ts
│       ├── chatbot/knowledge/[id]/route.ts
│       ├── dokter/route.ts
│       ├── dokter/[id]/route.ts
│       ├── dokter/[id]/jadwal/route.ts
│       ├── kelas/route.ts
│       ├── kelas/[id]/route.ts
│       ├── kelas/[id]/register/route.ts
│       ├── layanan/route.ts
│       ├── layanan/[slug]/route.ts
│       ├── promo/route.ts
│       ├── promo/[id]/route.ts
│       ├── settings/route.ts
│       ├── testimoni/route.ts
│       ├── testimoni/[id]/route.ts
│       ├── upload/route.ts
│       └── health/route.ts
├── components/
│   ├── ui/                          # Primitives — Button, Badge, Avatar
│   ├── public/                      # Public page components — lihat tree aktual via `ls`
│   ├── admin/
│   │   ├── AdminShellChrome.tsx     # Client wrapper — mobile drawer state, backdrop, Escape
│   │   ├── Sidebar.tsx              # Sticky desktop / drawer mobile
│   │   ├── TopBar.tsx               # Header + hamburger (mobile)
│   │   ├── FormField.tsx            # Label + control + error/hint wrapper (lihat Form Patterns)
│   │   ├── FormAlerts.tsx           # Error + success alert pair
│   │   ├── FormHeader.tsx           # Back button + eyebrow + title untuk form create/edit
│   │   ├── LogoutButton.tsx
│   │   ├── RichTextEditor.tsx       # Tiptap editor untuk blog & layanan
│   │   ├── StatsCard.tsx
│   │   └── StatusBadge.tsx          # BookingStatus → warna badge
│   └── ChatWidget.tsx               # AI chatbot inject point — baca bagian AI Chatbot
├── lib/
│   ├── auth.ts                      # JWT helper + getAdminFromCookies
│   ├── db.ts                        # Prisma client singleton (getPrisma)
│   ├── sanitize.ts                  # Input sanitization — wajib dipakai di semua API route
│   ├── api-handler.ts               # Wrapper API route: ApiError, requireAdmin, error mapping
│   ├── revalidate.ts                # Helper revalidatePath per-resource (lihat Form Patterns)
│   ├── storage.ts                   # Supabase Storage upload (bucket `amnion-uploads`)
│   ├── utils.ts                     # cn, whatsappUrl, getInitials, dll
│   ├── about-defaults.ts            # Default content untuk /tentang-klinik
│   ├── about-icons.tsx              # Map nama → Phosphor icon untuk About
│   ├── data/                        # Seed/static data (services, doctors, classes, articles)
│   ├── queries/                     # Server-only fetchers untuk public pages (cached + revalidatable)
│   └── hooks/                       # Client hooks (lihat Form Patterns)
│       ├── useApiFormSubmit.ts
│       └── useImageUpload.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── styles/
│   ├── globals.css                  # CSS variables (design tokens) + reset
│   └── components/                  # CSS Modules per component
│       ├── admin/                   # Module CSS khusus admin (AdminShell, Sidebar, *Form, dll)
│       ├── Navbar.module.css
│       ├── Hero.module.css
│       └── ...dst
├── middleware.ts                     # Proteksi semua route /admin/* kecuali /admin/login
├── next.config.mjs
├── prisma.config.ts
├── tsconfig.json
├── ecosystem.config.js              # PM2 config untuk VPS
└── .env.example
```

---

## Design System

### Prinsip Utama

1. **Zero italic** — `font-style: normal !important` di globals.css, scope `*`. Jangan pernah override.
2. **Zero emoji** — gunakan Phosphor Icons untuk semua ikon visual.
3. **Satu primary CTA per section** — jika dua `btn-primary` muncul bersamaan, turunkan salah satunya.
4. **Satu dark section per halaman** — biasanya testimoni + stats. Background `--ink`. Kontras ini yang memberi depth.
5. **Warna dominan per section** — rose di kehamilan, sage di anak, champagne di beauty. Tidak semua warna muncul bersama.
6. **Whitespace generous** — section padding minimum `var(--s24)` vertical.
7. **Spacing dari skala 4px** — gunakan `var(--s1)` hingga `var(--s32)`. Tidak ada arbitrary px di komponen.
8. **Warna via token** — selalu `var(--rose)`, bukan `#C8938A` langsung di komponen.

### CSS Variables (globals.css)

```css
:root {
  /* Brand — Primary */
  --rose:        #C8938A;
  --rose-d:      #A8736A;
  --rose-l:      #DEB8B3;
  --rose-s:      #F5EAE8;
  --rose-ss:     #FBF4F3;

  /* Brand — Secondary */
  --sage:        #8FA68B;
  --sage-d:      #6F8A6B;
  --sage-l:      #B8CDB5;
  --sage-s:      #EBF1EA;

  /* Brand — Accent */
  --champagne:   #C4A882;
  --champagne-d: #A48A64;
  --champagne-l: #DDD0BC;
  --champagne-s: #F5EFE6;

  /* Gold — dari logo */
  --gold:        #C4922A;
  --gold-l:      #DDB85A;
  --gold-s:      #FBF3E2;

  /* Ink — text */
  --ink:         #2D2926;
  --ink2:        #4A3F3A;
  --ink3:        #6B5E58;
  --ink4:        #9A8D88;
  --ink5:        #C4BAB7;

  /* Surfaces */
  --bg:          #FAF8F5;
  --bg2:         #F2EDE8;
  --bg3:         #EDE5DE;
  --surface:     #FFFFFF;
  --surface2:    #FBF9F7;

  /* Borders */
  --line:        #E8E0DC;
  --line2:       #D4C8C3;

  /* Semantic */
  --success:     #6A9E73;
  --success-d:   #4E7D57;
  --success-s:   #E8F4EA;
  --warning:     #C4A340;
  --warning-d:   #9E8030;
  --warning-s:   #FBF3D8;
  --danger:      #C8635A;
  --danger-d:    #A84840;
  --danger-s:    #FAE8E7;

  /* Radius */
  --r-xs:   4px;
  --r-sm:   8px;
  --r-md:   12px;
  --r-lg:   16px;
  --r-xl:   24px;
  --r-2xl:  40px;
  --r-pill: 999px;

  /* Shadows */
  --shadow-xs:    0 1px 3px rgba(45,41,38,0.05);
  --shadow-sm:    0 2px 10px rgba(45,41,38,0.07);
  --shadow-md:    0 6px 24px rgba(45,41,38,0.09);
  --shadow-lg:    0 12px 40px rgba(45,41,38,0.11);
  --shadow-xl:    0 24px 64px rgba(45,41,38,0.13);
  --shadow-rose:  0 8px 32px rgba(200,147,138,0.28);

  /* Spacing — 4px base */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px;
  --s5:20px; --s6:24px; --s8:32px; --s10:40px;
  --s12:48px; --s16:64px; --s20:80px; --s24:96px; --s32:128px;

  /* Typography */
  --f-heading: 'Cormorant Garamond', Georgia, serif;
  --f-body:    'Plus Jakarta Sans', -apple-system, sans-serif;

  /* Motion */
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.45, 0, 0.55, 1);
  --dur-fast:    0.15s;
  --dur-base:    0.25s;
  --dur-slow:    0.50s;

  /* Layout */
  --max-w: 1240px;
}

/* ZERO ITALIC — enforced globally */
*, *::before, *::after {
  font-style: normal !important;
}
```

### Typography Scale

| Class | Font | Size | Weight | Use |
|-------|------|------|--------|-----|
| Hero title | Cormorant Garamond | 76px desktop / 48px mobile | 700 | Hero H1 |
| Section title | Cormorant Garamond | 60px desktop / 40px mobile | 700 | Section H2 |
| Card heading | Cormorant Garamond | 26px | 600 | Card H3 |
| Doctor name | Cormorant Garamond | 22px | 600 | Doctor card name |
| UI heading (h5) | Plus Jakarta Sans | 16px | 600 | Admin page title |
| Eyebrow | Plus Jakarta Sans | 11px uppercase | 600 | Section label |
| Body large | Plus Jakarta Sans | 17–18px | 400 | Lead paragraph |
| Body | Plus Jakarta Sans | 16px | 400 | Default body |
| Body small | Plus Jakarta Sans | 14px | 400 | Secondary text |
| Caption | Plus Jakarta Sans | 12px | 400–500 | Meta, timestamp |

### Button Variants

```tsx
// Variant names yang stabil — jangan rename
<Button variant="primary">      // Rose — satu per section
<Button variant="secondary">    // Outline rose
<Button variant="champagne">    // Champagne — kelas/secondary premium
<Button variant="surface">      // White border — WhatsApp / navigasi
<Button variant="ghost">        // Minimal — link-like, arrow CTA
<Button variant="ivory-solid">  // Dark section primary CTA
<Button variant="ivory">        // Dark section secondary CTA
<Button variant="whatsapp">     // Green — WhatsApp only
<Button variant="success">      // Admin — konfirmasi
<Button variant="danger">       // Admin — tolak/hapus
```

### Badge Variants

```tsx
<Badge variant="rose">         // Pilar kehamilan
<Badge variant="sage">         // Pilar anak
<Badge variant="champagne">    // Pilar beauty
<Badge variant="gold">         // Premium marker
<Badge variant="ivory">        // Di atas dark section
<Badge variant="pending">      // Booking status
<Badge variant="confirmed">    // Booking status
<Badge variant="rejected">     // Booking status
<Badge variant="completed">    // Booking status
```

---

## Halaman — Public Website

### Beranda (`/`)

Section flow beranda — urutan ini tidak boleh diubah tanpa alasan:

1. **TopBar** — background `--ink`, teks muted ivory, info jam + lokasi + appointment
2. **Navbar** — sticky, backdrop blur, logo kiri, links tengah, CTA kanan
3. **Hero** — background-driven image slider dengan 5 foto ruangan klinik asli
4. **Marquee strip** — dark background, scrolling horizontal, daftar semua layanan
5. **Pilar layanan** — 3 kartu (Kehamilan / Anak / Beauty) dengan warna berbeda
6. **Ambience** — photo gallery kiri + feature list kanan, menampilkan foto klinik asli
7. **Dokter & Jadwal** — 4-column grid dokter card + CTA booking
8. **Kelas & Workshop** — 3 kartu kelas aktif dengan jadwal dan harga
9. **Testimoni + Stats** — DARK SECTION (`background: var(--ink)`)
10. **Booking Form** — split layout: foto kiri, form kanan
11. **Footer** — dark background, 4-column

### Hero Slider

Hero menggunakan background-driven image slider — **bukan** 2-column grid. Foto klinik menjadi background penuh, teks di overlay kiri.

Foto yang tersedia (path di `/public/images/`, semua format WebP):
- `hero-main.webp` — main hero (lobby/resepsionis)
- `nature-view-room.webp` — ruang konsultasi dengan view alam
- `bed-view.webp` — ruang pemeriksaan kandungan
- `child-lounge.webp` — ruang tunggu anak
- `child-room.webp` — kamar anak
- `pediatric-room.webp` — ruang pediatrik
- `yoga-class.webp` — kelas prenatal yoga

Setiap slide memiliki caption yang mendeskripsikan ruangan tersebut (floating card kanan bawah).

### Foto Klinik — Asset Tersedia

Semua foto sudah ada di `/public/images/` dalam format **WebP** (sudah dioptimasi — total ~1.5 MB dari source 16 MB). Gunakan `next/image` dengan `priority` untuk hero, lazy untuk lainnya. Tidak perlu menambah file `.jpg`/`.png` baru — selalu convert dulu ke `.webp` (script: `node scripts/convert-images.mjs --delete`).

Foto dikurasi dalam frame-style dengan background peach gradient dan gold botanical ornament — ini adalah style foto asli dari Amnion Clinic. Di website, gunakan foto tanpa crop frame tersebut jika tersedia versi clean-nya, atau gunakan as-is sebagai section imagery.

### Logo

File: `/public/images/amnion-logo.webp` (WebP lossless dengan alpha channel)

Di navbar dan footer pakai file yang sama. Untuk dark background, filter `brightness(0) invert(1)` untuk versi putih.

Height logo di navbar: **48px**. Di footer: **60px**.

### Halaman Layanan

Tiga sub-halaman dedicated:
- `/layanan/kehamilan` — Obgyn, NIPT, Fetal Medicine, USG 2D/4D, Prenatal Yoga, Senam Hamil
- `/layanan/anak` — Dokter Anak (DSA), Psikologi, Play Therapy, Baby Massage, Newborn Care, MPASI
- `/layanan/beauty` — Facial Aman Bumil/Busui, Vaginal Care, Body Shaping, Infus Vitamin, Stem Cell

Setiap halaman layanan punya: hero section, daftar sub-layanan dengan ikon, pricing (jika ada), CTA booking.

### Halaman Dokter

Grid 4-column. Setiap doctor card:
- Foto dokter (placeholder gradient sampai foto asli tersedia)
- Nama lengkap dengan gelar
- Spesialisasi (badge berwarna sesuai pilar)
- Schedule chips (hari + jam)
- Tombol "Buat Janji" → link ke `/booking?dokter=[id]`

### Halaman Booking

Form fields:
- Nama lengkap (required)
- Nomor WhatsApp (required, validasi format Indonesia)
- Email (optional)
- Pilih layanan (select — dari data DB)
- Pilih dokter (select — filter berdasarkan layanan, optional)
- Tanggal preferensi (date picker)
- Waktu preferensi (select: Pagi 09-12 / Siang 12-15 / Sore 15-18 / Malam 18-21)
- Catatan (textarea, optional)

Setelah submit: tampilkan success screen dengan informasi "Tim kami akan menghubungi Anda via WhatsApp dalam 1×24 jam" + tombol WhatsApp sebagai fallback langsung.

---

## Admin Panel (`/admin/*`)

### Auth Rules

- `/admin/login` — satu-satunya admin route yang tidak perlu auth
- Semua `/admin/*` route lainnya di-protect via `middleware.ts`
- JWT disimpan di HttpOnly cookie, bukan localStorage
- Token expires: 8 jam
- **Tidak ada link, tombol, atau referensi ke `/admin/login` di halaman publik manapun**

```typescript
// middleware.ts
export const config = {
  matcher: ['/admin/:path*'],
}

export function middleware(request: NextRequest) {
  const isLoginPage = request.nextUrl.pathname === '/admin/login'
  if (isLoginPage) return NextResponse.next()

  const token = request.cookies.get('amnion_admin_token')
  if (!token) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  // verify JWT...
}
```

### Admin Modules

| Route | Fungsi |
|-------|--------|
| `/admin/dashboard` | Stats overview: total booking, dokter aktif, kelas aktif, booking pending |
| `/admin/dokter` | CRUD dokter: nama, gelar, spesialisasi, bio, foto, jadwal per hari |
| `/admin/layanan` | Edit konten 3 pilar layanan (rich text) |
| `/admin/kelas` | CRUD kelas/workshop: nama, deskripsi, jadwal, harga, kuota, toggle aktif |
| `/admin/booking` | Lihat semua booking, filter by status, konfirmasi/tolak, catatan |
| `/admin/blog` | CRUD artikel + rich text editor (Tiptap) + toggle publish |
| `/admin/testimoni` | CRUD testimoni + toggle publish + atur urutan tampil |
| `/admin/chatbot` | CRUD FAQ knowledge base untuk AI chatbot |
| `/admin/settings` | Edit: nama klinik, alamat, nomor WA, jam buka weekday/weekend, link sosmed, Google Maps embed |

### Admin Sidebar Navigation

```
[Logo "Amnion Admin"]
─── Utama ───
Dashboard
Booking (badge: jumlah pending)
─── Konten ───
Promo
Tentang Klinik
Dokter
Layanan
Kelas
Blog
Testimoni
─── Sistem ───
Pengaturan
─── [Tombol Keluar di TopBar] ───
```

### Admin Shell — Desktop & Mobile

Layout admin (`app/admin/(panel)/layout.tsx`) memakai **`<AdminShellChrome>`** (client wrapper) — bukan render Sidebar + TopBar langsung. Alasan: butuh state untuk drawer mobile.

- **Desktop (≥960px):** Sidebar sticky 260px di kiri, TopBar sticky di atas konten.
- **Mobile (<960px):** Sidebar berubah jadi drawer `position: fixed` (off-screen via `translateX(-100%)`). TopBar memunculkan tombol hamburger (`List` icon). Klik hamburger → `mobileOpen = true` → sidebar slide-in + backdrop muncul (z-index: backdrop 65, sidebar 70).
- **Auto-close:** route change (`usePathname` effect), klik backdrop, tombol X di brand sidebar, atau key `Escape`.
- **Body scroll lock** aktif selama drawer terbuka.

Kalau menambah halaman admin baru, cukup taruh di `(panel)/<resource>/` — chrome otomatis.

---

## Database Schema (Prisma)

```prisma
model AdminUser {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String
  name         String
  lastLogin    DateTime?
  createdAt    DateTime @default(now())
}

model Doctor {
  id             String           @id @default(uuid())
  slug           String           @unique
  name           String
  title          String           // "Sp.OG", "Sp.A", dll
  specialization String
  pilar          Pilar
  bio            String           @db.Text
  photoUrl       String?
  isActive       Boolean          @default(true)
  displayOrder   Int              @default(0)
  schedules      DoctorSchedule[]
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
}

model DoctorSchedule {
  id          String    @id @default(uuid())
  doctorId    String
  doctor      Doctor    @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  dayOfWeek   DayOfWeek
  timeStart   String    // "09:00"
  timeEnd     String    // "17:00"
  isAvailable Boolean   @default(true)
}

model Service {
  id           String   @id @default(uuid())
  slug         String   @unique
  pilar        Pilar
  title        String
  description  String   @db.Text
  content      String   @db.Text  // rich text HTML
  iconName     String?  // Phosphor icon name
  isActive     Boolean  @default(true)
  displayOrder Int      @default(0)
  updatedAt    DateTime @updatedAt
}

model Class {
  id             String              @id @default(uuid())
  title          String
  description    String              @db.Text
  scheduleDay    String              // "Kamis & Minggu"
  scheduleTime   String              // "09:00 – 11:00"
  price          Int                 // dalam rupiah
  priceOld       Int?                // harga coret
  quota          Int
  registeredCount Int               @default(0)
  isActive       Boolean             @default(true)
  nextSession    DateTime?
  photoUrl       String?
  registrations  ClassRegistration[]
  updatedAt      DateTime            @updatedAt
}

model ClassRegistration {
  id          String   @id @default(uuid())
  classId     String
  class       Class    @relation(fields: [classId], references: [id])
  name        String
  phone       String
  email       String?
  registeredAt DateTime @default(now())
}

model Booking {
  id              String        @id @default(uuid())
  name            String
  phone           String
  email           String?
  service         String
  doctorId        String?
  preferredDate   DateTime?
  preferredTime   String?
  notes           String?       @db.Text
  status          BookingStatus @default(PENDING)
  adminNotes      String?       @db.Text
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

model Article {
  id          String   @id @default(uuid())
  slug        String   @unique
  title       String
  excerpt     String   @db.Text
  content     String   @db.Text
  coverUrl    String?
  category    ArticleCategory
  isPublished Boolean  @default(false)
  publishedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Testimonial {
  id           String   @id @default(uuid())
  name         String
  role         String?  // "Pasien Prenatal Care · 2024"
  content      String   @db.Text
  rating       Int      @default(5)
  avatarInitials String?
  isPublished  Boolean  @default(false)
  displayOrder Int      @default(0)
  createdAt    DateTime @default(now())
}

model ClinicSetting {
  id        String   @id @default(uuid())
  key       SettingKey @unique
  value     String   @db.Text
  updatedAt DateTime @updatedAt
}

model ChatbotKnowledge {
  id          String          @id @default(uuid())
  category    ChatbotCategory
  question    String
  answer      String          @db.Text
  isActive    Boolean         @default(true)
  displayOrder Int            @default(0)
  updatedAt   DateTime        @updatedAt
}

// ── Enums ──

enum Pilar {
  KEHAMILAN
  ANAK
  BEAUTY_WELLNESS
}

enum DayOfWeek {
  SENIN
  SELASA
  RABU
  KAMIS
  JUMAT
  SABTU
  MINGGU
}

enum BookingStatus {
  PENDING
  CONFIRMED
  REJECTED
  COMPLETED
}

enum ArticleCategory {
  KEHAMILAN
  ANAK
  NUTRISI
  BEAUTY
  WELLNESS
  PARENTING
}

enum ChatbotCategory {
  LAYANAN
  DOKTER
  KELAS
  BOOKING
  LOKASI
  HARGA
  UMUM
}

enum SettingKey {
  clinic_name
  address
  whatsapp_number
  phone_number
  hours_weekday
  hours_weekend
  instagram_url
  maps_embed_url
  maps_link
  email
}
```

---

## API Routes

Semua API di `/app/api/`. Convention:
- `GET` tanpa auth = public endpoint
- `POST`, `PUT`, `DELETE`, `PATCH` → wajib `requireAdmin()` kecuali: booking submit, class register
- Selalu sanitize input sebelum masuk DB (`lib/sanitize.ts`)
- Return format: `{ data, error?, message? }`
- Error HTTP codes: 400 (bad request), 401 (unauthorized), 404 (not found), 500 (server error)

```typescript
// lib/auth.ts — pattern wajib di setiap admin API route
export async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get('amnion_admin_token')?.value
  if (!token) throw new ApiError(401, 'Unauthorized')
  const payload = verifyJWT(token)
  return payload
}

// Contoh penggunaan di API route:
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  await requireAdmin(request)
  // ... logika hapus
}
```

### Revalidate setelah mutasi

Semua mutation API route (POST/PATCH/DELETE) yang menyentuh data publik **wajib** memanggil helper di `lib/revalidate.ts` setelah commit DB berhasil — agar ISR public pages langsung refresh tanpa menunggu fallback `revalidate = 300`.

| Resource | Helper | Halaman yang di-revalidate |
|----------|--------|----------------------------|
| Dokter | `revalidatePublicDoctors(slug?)` | `/`, `/dokter`, `/dokter/[slug]` |
| Kelas | `revalidatePublicClasses()` | `/`, `/kelas` |
| Layanan | `revalidatePublicServices(slug?)` | `/`, `/layanan`, `/layanan/[slug]` |
| Artikel | `revalidatePublicArticles(slug?)` | `/blog`, `/blog/[slug]` |
| Promo | `revalidatePublicPromos()` | `/` |
| Testimoni | `revalidatePublicTestimonials()` | `/` |
| About | `revalidatePublicAbout()` | `/tentang-klinik` |
| Settings | `revalidatePublicSettings()` | seluruh `/` layout (Navbar/Footer/TopBar) |

Helper di-mark `import 'server-only'` — jangan import dari client.

---

## Form Patterns (Admin)

Semua admin form (`DoctorForm`, `ClassForm`, `BlogForm`, `PromoForm`, `TentangForm`, `TestimonialForm`) harus pakai pola berikut. Form publik (LoginForm, BookingForm) saat ini belum migrasi — boleh raw `fetch` sementara.

### Hooks

**`useApiFormSubmit<TData>({ defaultErrorMessage? })`** — `lib/hooks/useApiFormSubmit.ts`
- Mengelola state: `submitting`, `formError`, `fieldErrors`, `success`.
- API: `submit({ url, method?, body? })` → `Promise<SubmitResult<TData>>` (discriminated union `{ ok: true, data, message } | { ok: false, error, fieldErrors? }`).
- Pada error: auto flip `submitting = false`. Pada success: **biarkan `submitting = true`** sampai caller navigasi atau panggil `setSubmitting(false)` — mencegah tombol "double-click" antara success dan redirect.
- Map response `{ error, errors: { field: msg } }` → `formError` + `fieldErrors`. Gunakan `clearFieldError(key)` saat user mengetik untuk feedback live.

**`useImageUpload({ folder, onSuccess?, onError?, onBeforeUpload? })`** — `lib/hooks/useImageUpload.ts`
- POST `FormData` ke `/api/upload` (Supabase Storage via `lib/storage.ts`).
- API: `uploadFromEvent(e)` untuk `<input type="file" onChange>` single-file (kasus dominan), `uploadOne(file)` untuk caller multi-file, `withUploading(async fn)` untuk wrap loop multi-file biar overlay "Mengunggah…" tidak flicker.
- Tidak meng-handle alert sendiri — pipe error ke `setFormError` lewat opsi `onError`.

### Komponen primitif

| Komponen | Tujuan |
|----------|--------|
| `<FormHeader backHref eyebrow title />` | Tombol "Kembali" + judul untuk form create/edit. Skip kalau form single-page (TentangForm). |
| `<FormField label hint? error? required?>{control}</FormField>` | Wrapper label + control + error/hint. Error mengalahkan hint. |
| `<FormAlerts formError success />` | Pasangan alert merah + hijau. Tidak render kalau keduanya null. |

Ketiganya import style dari `styles/components/admin/DoctorForm.module.css` — shared module untuk semua admin form. Jangan duplikat `.field`/`.alert`/`.label` di module lain.

### Pola wiring penuh

```tsx
const { submitting, formError, fieldErrors, success, submit, clearFieldError, setFormError }
  = useApiFormSubmit<{ id: string }>({ defaultErrorMessage: 'Gagal menyimpan dokter.' })

const { uploading, fileInputRef, openPicker, uploadFromEvent }
  = useImageUpload({
      folder: 'doctors',
      onSuccess: (url) => setPhotoUrl(url),
      onError: (msg) => setFormError(msg),
      onBeforeUpload: () => { setFormError(null); clearFieldError('photoUrl') },
    })

async function onSubmit(e: FormEvent) {
  e.preventDefault()
  const result = await submit({
    url: isEdit ? `/api/dokter/${id}` : '/api/dokter',
    method: isEdit ? 'PATCH' : 'POST',
    body: { name, title, /* ... */ },
  })
  if (result.ok) router.push('/admin/dokter')
}
```

### Saat **tidak** pakai hook

Boleh raw `fetch` kalau form punya state khusus yang tidak fit hook:
- Multi-action di satu komponen (mis. `BookingActions` punya `busy: 'status' | 'notes'` — discriminated string, bukan boolean).
- Form publik dengan side-effect bukan-navigasi (LoginForm dan BookingForm sudah migrasi — keduanya kombinasikan `submit()` dengan caller-side post-success: `router.replace`/`refresh` untuk LoginForm, set `submitted=true` untuk BookingForm).

---

## AI Chatbot — Inject Point

ChatWidget adalah komponen yang **sudah disiapkan sebagai inject point** — sistem AI chatbot sesungguhnya sudah ada dan akan disambungkan kemudian oleh developer.

```typescript
// components/ChatWidget.tsx
interface ChatWidgetProps {
  endpoint?: string        // URL chatbot eksternal — diisi saat inject
  clinicPhone: string      // Nomor WA fallback dari DB settings
}

export function ChatWidget({ endpoint, clinicPhone }: ChatWidgetProps) {
  // Jika endpoint tidak tersedia → tampilkan WhatsApp button sebagai fallback
  // Jika endpoint tersedia → render chat panel
}
```

Knowledge base yang dikelola admin (`/admin/chatbot`) disimpan di tabel `ChatbotKnowledge` dan dapat diambil via `GET /api/chatbot/knowledge`. Sistem chatbot eksternal dapat hit endpoint ini untuk mendapat context terkini dari klinik (jadwal, harga, FAQ).

**Posisi widget:** fixed bottom-right, z-index 50. FAB button dengan ikon `PhChatTeardropDots`. Pulsing ring animation.

**Fallback behavior:** Jika chatbot belum diinjek, FAB langsung open WhatsApp link `https://wa.me/${clinicPhone}`.

---

## Konten Klinik — Data Aktual

Data ini berdasarkan riset publik dari Instagram @amnion.clinic dan sumber lain. Gunakan sebagai seed data dan default content.

### Informasi Klinik

```
Nama     : Amnion Clinic
Alamat   : Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan
WhatsApp : 0877-7810-8320
Jam buka : Senin–Jumat 09.00–21.00 | Sabtu–Minggu 09.00–15.00
Model    : By Appointment Only
Instagram: @amnion.clinic
```

### Dokter yang Teridentifikasi

```
1. dr. M. Charnaen Ibrahim, Sp.OG — Founder, Dokter Kandungan
   Juga bertugas di RS Pondok Indah-Bintaro
   Pilar: KEHAMILAN

2. dr. Dhimas Naufal, Sp.A — Dokter Spesialis Anak
   Pilar: ANAK

3. dr. Kartika Ramadhayani, Sp.OG — Dokter Kandungan
   Pilar: KEHAMILAN
```

*Sisa dokter (total 8) belum teridentifikasi — jadikan placeholder "Dokter Spesialis" dengan badge pilar.*

### Pilar Layanan

**Pilar 1: Kehamilan & Kesehatan Perempuan**
- Konsultasi Obgyn
- USG 2D / 4D
- NIPT (mulai Rp 2.128.000)
- Fetal Medicine
- Vaksin Kehamilan
- Senam Hamil (gratis, usia kehamilan 28 minggu+)
- Prenatal Yoga (Rp 50.000/sesi, Kamis & Minggu)
- Konselor Laktasi (Rp 633.080)
- Pasang IUD (Rp 1.125.712)

**Pilar 2: Anak & Keluarga**
- Konsultasi Dokter Anak (DSA)
- Imunisasi / Vaksin
- Psikologi Anak & Dewasa
- Play Therapy
- Baby Massage
- Newborn Care (homecare 7 hari: Rp 1.223.600)
- Workshop MPASI "Belajar Makan Tanpa Air Mata"
- Tumbuh Kembang

**Pilar 3: Beauty & Wellness Aman**
- Facial Aman Bumil & Busui
- Chemical Peeling
- Botox Injection
- PRP Treatment
- Vaginal Wash / Vaginal Care
- Infus Vitamin / Skin Booster (in-clinic & homecare)
- Body Shaping / Proportional Body Shape Injection
- Stem Cell Therapy
- Spa Ibu Hamil & Bayi

### Kelas & Workshop

```
1. Prenatal Yoga
   Jadwal: Kamis & Minggu
   Harga: Rp 50.000/sesi

2. Senam Hamil
   Jadwal: Rutin, usia kehamilan 28 minggu+
   Harga: Gratis

3. Workshop Newborn Care
   Format: Workshop intensif

4. Workshop MPASI "Belajar Makan Tanpa Air Mata"
   Format: Workshop intensif

5. LIVE Edukasi ADHD & Parenting
   Format: Instagram Live / Webinar
```

---

## Framer Motion — Animation Guidelines

```typescript
// Scroll reveal — gunakan di semua section
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
}

// Stagger children — untuk grid cards
const stagger = {
  whileInView: { transition: { staggerChildren: 0.08 } }
}

// Card hover lift — gunakan di DoctorCard, ClassCard, dll
const cardHover = {
  whileHover: { y: -4, transition: { duration: 0.2 } }
}

// Hero content stagger — mount animation
const heroStagger = {
  animate: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } }
}

// Modal — AnimatePresence dengan scale
const modal = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
  transition: { duration: 0.28 }
}

// Toast — slide in dari kanan
const toast = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 100 },
  transition: { duration: 0.30 }
}
```

Jangan gunakan Framer Motion untuk hover state sederhana di button — cukup CSS transition. Motion dipakai untuk: scroll reveal, page mount, modal, toast, chatbot panel.

---

## Environment Variables

```bash
# .env.example — copy ke .env.local untuk development
DATABASE_URL="postgresql://user:password@localhost:5432/amnion_clinic"
JWT_SECRET="ganti-dengan-string-random-minimum-32-karakter"
JWT_EXPIRES_IN="8h"
NEXT_PUBLIC_SITE_URL="https://amnionclinic.com"
NEXT_PUBLIC_WA_NUMBER="6287778108320"
NODE_ENV="development"
UPLOAD_DIR="/var/www/amnion-clinic/uploads"
```

---

## Deployment (VPS)

```bash
# PM2 ecosystem config
# ecosystem.config.js
module.exports = {
  apps: [{
    name: 'amnion-clinic',
    script: 'node_modules/.bin/next',
    args: 'start',
    instances: 1,
    env: { NODE_ENV: 'production', PORT: 3000 }
  }]
}
```

```nginx
# Nginx config skeleton
server {
    listen 443 ssl;
    server_name amnionclinic.com www.amnionclinic.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads/ {
        alias /var/www/amnion-clinic/uploads/;
        expires 30d;
    }
}
```

---

## Rules — Yang Dilarang

Ini adalah aturan yang tidak boleh dilanggar dalam kondisi apapun:

1. **Jangan gunakan Tailwind CSS** — styling hanya via CSS Modules + CSS variables
2. **Jangan gunakan emoji** di UI — gunakan Phosphor Icons
3. **Jangan gunakan font-style italic** — sudah di-enforce via CSS global
4. **Jangan hardcode warna** sebagai hex di komponen — selalu via CSS custom property
5. **Jangan buat link/button ke `/admin/login`** di halaman publik manapun
6. **Jangan gunakan localStorage/sessionStorage** untuk auth token — harus HttpOnly cookie
7. **Jangan skip input sanitization** di API routes — selalu `lib/sanitize.ts`
8. **Jangan buat komponen AI chatbot dari scratch** — ChatWidget adalah inject point, bukan implementasi
9. **Jangan pakai arbitrary px** untuk spacing di komponen — hanya `var(--s1)` sampai `var(--s32)`
10. **Jangan tambahkan dependency baru** tanpa memeriksa apakah sudah ada solusinya di stack yang ada

---

## Rules — Yang Wajib Dilakukan

1. **Baca CLAUDE.md ini** sebelum membuat file baru atau mengubah file yang ada
2. **Gunakan `next/image`** untuk semua gambar — bukan `<img>` tag langsung
3. **Gunakan TypeScript strict** — tidak ada `any` yang tidak perlu
4. **Validate di server** setiap input yang masuk ke API route, terlepas dari client-side validation
5. **Test middleware** setelah setiap perubahan di `middleware.ts` — route protection adalah critical
6. **Gunakan Prisma transactions** untuk operasi yang melibatkan lebih dari satu tabel
7. **Seed data klinik** (`prisma/seed.ts`) harus selalu dalam keadaan runnable untuk fresh setup
8. **Komponen UI primitif** (Button, Badge, Avatar) harus reusable — tidak ada duplikasi styling antar komponen

---

## Reference Files

| File | Isi |
|------|-----|
| `AMNION_CLINIC_SYSTEM_ARCHITECTURE.md` | SAD lengkap: ERD, route map, tech decisions |

Komponen React, design tokens, dan visual sudah live di codebase (`components/`, `styles/globals.css`, `styles/components/`). Baca dari sumber aslinya — bukan dokumen mockup.

---

*End of CLAUDE.md*