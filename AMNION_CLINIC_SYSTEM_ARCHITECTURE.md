# 🏥 Amnion Clinic — System Architecture Document

> **Generated:** 2026-05-17
> **Project:** Amnion Clinic Website & Admin Panel
> **Purpose:** Comprehensive technical blueprint for the Amnion Clinic public website and content management system.
> **Stack:** Next.js 14 App Router (monorepo) · Vanilla CSS Design System · PostgreSQL · JWT Auth
> **Deployment:** VPS (self-hosted) · Nginx reverse proxy · PM2 process manager

---

## Table of Contents

1. [Global Use Case Diagram](#1-global-use-case-diagram)
2. [Core User Flows](#2-core-user-flows)
   - [2.1 Public Visitor Flow](#21-public-visitor-flow)
   - [2.2 Booking Flow](#22-booking-flow)
   - [2.3 Admin Content Management Flow](#23-admin-content-management-flow)
3. [Entity Relationship Diagram](#3-entity-relationship-diagram)
4. [Tech Stack & Route Summary](#4-tech-stack--route-summary)
5. [Design System](#5-design-system)
6. [AI Chatbot Integration](#6-ai-chatbot-integration)
7. [Deployment Architecture](#7-deployment-architecture)

---

## 1. Global Use Case Diagram

The platform serves two distinct actors. Public visitors browse and convert via booking or WhatsApp. Super Admin manages all content via a protected panel accessible only through direct URL — no public-facing login button exists anywhere on the public site.

```mermaid
graph TB
    subgraph System["🏥 Amnion Clinic Platform"]
        direction TB

        subgraph PublicUC["Public Visitor Capabilities"]
            direction TB
            V1["Browse layanan & pilar klinik"]
            V2["Lihat profil & jadwal dokter"]
            V3["Lihat kelas & workshop"]
            V4["Baca artikel & edukasi"]
            V5["Submit form booking appointment"]
            V6["Chat dengan AI Chatbot 24 jam"]
            V7["Klik CTA ke WhatsApp"]
            V8["Lihat lokasi & jam operasional"]
        end

        subgraph AdminUC["Super Admin Capabilities"]
            direction TB
            A1["Manage Dokter (CRUD + jadwal + foto)"]
            A2["Manage Layanan (CRUD konten 3 pilar)"]
            A3["Manage Kelas & Workshop (CRUD + kuota)"]
            A4["Manage Booking (lihat, konfirmasi, tolak)"]
            A5["Manage Blog & Artikel (rich text editor)"]
            A6["Manage Testimoni (CRUD + toggle publish)"]
            A7["Manage AI Chatbot Knowledge Base"]
            A8["Settings Klinik (kontak, jam, alamat, sosmed)"]
            A9["Lihat Analytics & Stats sederhana"]
        end
    end

    VISITOR["👤 Pengunjung Publik"]
    ADMIN["👤 Super Admin"]

    VISITOR --> V1 & V2 & V3 & V4 & V5 & V6 & V7 & V8
    ADMIN --> A1 & A2 & A3 & A4 & A5 & A6 & A7 & A8 & A9
```

---

## 2. Core User Flows

### 2.1 Public Visitor Flow

Traces the journey of a new visitor from landing to conversion — either booking appointment or contacting via WhatsApp.

```mermaid
flowchart TD
    A["Visitor tiba di beranda /"] --> B["Scroll hero section"]
    B --> C{"Tertarik dengan layanan?"}
    C -->|Ya| D["Klik CTA 'Lihat Layanan'"]
    C -->|Langsung booking| G
    D --> E["Browse /layanan/:slug"]
    E --> F{"Ingin konsultasi?"}
    F -->|WhatsApp| WA["Klik tombol WhatsApp\nBuka wa.me/..."]
    F -->|Booking formal| G
    G["Klik 'Jadwalkan Kunjungan'"] --> H["Isi form /booking\n(nama, kontak, layanan, tanggal preferensi)"]
    H --> I["Submit form\nPOST /api/booking"]
    I --> J["Booking tersimpan di DB\nStatus: PENDING"]
    J --> K["Admin menerima notifikasi booking baru"]
    K --> L["Admin konfirmasi atau tolak\ndi /admin/booking"]
    L --> M["Visitor dihubungi via WhatsApp\noleh staf klinik"]

    style A fill:#C8938A,color:#fff
    style J fill:#8FA68B,color:#fff
    style M fill:#C4A882,color:#2D2926
```

### 2.2 Booking Flow

Detail teknis alur booking dari sisi sistem — request lifecycle dari form submission ke database.

```mermaid
flowchart TD
    A["Visitor mengisi BookingForm\n/booking"] --> B["Client-side validation\n(nama, nomor, layanan required)"]
    B --> C{"Valid?"}
    C -->|Tidak| D["Tampilkan inline error\nFokus ke field bermasalah"]
    D --> B
    C -->|Ya| E["POST /api/booking\n{ name, phone, service, preferredDate, notes }"]
    E --> F["API Route handler\napp/api/booking/route.ts"]
    F --> G["Sanitize & validate input\nserver-side"]
    G --> H["INSERT ke tabel bookings\nstatus = PENDING"]
    H --> I["Return 201 Created\n{ bookingId, status }"]
    I --> J["Tampilkan success screen\n'Terima kasih, kami akan menghubungi Anda'"]
    J --> K["WhatsApp CTA sebagai fallback\n'Atau langsung hubungi kami'"]

    style A fill:#C8938A,color:#fff
    style H fill:#8FA68B,color:#fff
    style J fill:#C4A882,color:#2D2926
```

### 2.3 Admin Content Management Flow

Alur admin untuk mengelola konten website — dari login sampai publish konten.

```mermaid
flowchart TD
    A["Admin akses /admin/login\n(tidak ada link dari halaman publik)"] --> B["Input email + password"]
    B --> C["POST /api/auth/login"]
    C --> D{"Credentials valid?"}
    D -->|Tidak| E["Return 401\nTampilkan error message"]
    E --> B
    D -->|Ya| F["Generate JWT\nSet HttpOnly cookie\n(maxAge: 8 jam)"]
    F --> G["Redirect ke /admin/dashboard"]
    G --> H["Admin memilih modul konten"]

    H --> I1["Manage Dokter\n/admin/dokter"]
    H --> I2["Manage Layanan\n/admin/layanan"]
    H --> I3["Manage Kelas\n/admin/kelas"]
    H --> I4["Manage Booking\n/admin/booking"]
    H --> I5["Manage Blog\n/admin/blog"]
    H --> I6["Settings\n/admin/settings"]

    I1 --> J["CRUD operations\nvia API Routes"]
    I2 --> J
    I3 --> J
    I4 --> J
    I5 --> J
    I6 --> J

    J --> K["Perubahan tersimpan di PostgreSQL"]
    K --> L["Public website reflect perubahan\n(Next.js revalidation)"]

    style A fill:#C4A882,color:#2D2926
    style F fill:#8FA68B,color:#fff
    style L fill:#C8938A,color:#fff
```

---

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    DOCTORS {
        uuid id PK
        string name
        string title
        string specialization
        string photo_url
        text bio
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    DOCTOR_SCHEDULES {
        uuid id PK
        uuid doctor_id FK
        string day_of_week
        string time_start
        string time_end
        boolean is_available
    }

    SERVICES {
        uuid id PK
        string slug
        string category
        string title
        text description
        text content
        string icon
        boolean is_active
        int display_order
        timestamp updated_at
    }

    CLASSES {
        uuid id PK
        string title
        text description
        string schedule_day
        string schedule_time
        int price
        int quota
        int registered_count
        boolean is_active
        date next_session
        timestamp updated_at
    }

    CLASS_REGISTRATIONS {
        uuid id PK
        uuid class_id FK
        string name
        string phone
        string email
        timestamp registered_at
    }

    BOOKINGS {
        uuid id PK
        string name
        string phone
        string email
        string service
        date preferred_date
        string preferred_time
        text notes
        booking_status status
        timestamp created_at
        timestamp updated_at
    }

    ARTICLES {
        uuid id PK
        string slug
        string title
        text excerpt
        text content
        string cover_url
        string category
        boolean is_published
        timestamp published_at
        timestamp created_at
        timestamp updated_at
    }

    TESTIMONIALS {
        uuid id PK
        string name
        string role
        text content
        int rating
        string photo_url
        boolean is_published
        int display_order
        timestamp created_at
    }

    CLINIC_SETTINGS {
        uuid id PK
        string key
        text value
        timestamp updated_at
    }

    CHATBOT_KNOWLEDGE {
        uuid id PK
        string category
        string question
        text answer
        boolean is_active
        int display_order
        timestamp updated_at
    }

    ADMIN_USERS {
        uuid id PK
        string email
        string password_hash
        string name
        timestamp last_login
        timestamp created_at
    }

    DOCTORS ||--o{ DOCTOR_SCHEDULES : "memiliki"
    CLASSES ||--o{ CLASS_REGISTRATIONS : "menerima"
```

---

## 4. Tech Stack & Route Summary

### 4.1 Core Technologies

| Layer | Technology | Version |
|---|---|---|
| **Framework** | Next.js App Router (monorepo) | 14.x |
| **UI Library** | React | 18.x |
| **Styling** | Vanilla CSS (Custom Design System) | — |
| **Language** | TypeScript | 5.x |
| **ORM** | Prisma Client | 5.x |
| **Database** | PostgreSQL | 15.x |
| **Authentication** | JWT (jsonwebtoken) + bcryptjs | — |
| **Cookie** | HttpOnly secure cookie (js-cookie server-side only) | — |
| **File Uploads** | Next.js built-in + disk/cloud storage | — |
| **Rich Text** | Tiptap (headless editor) | 2.x |
| **Process Manager** | PM2 | latest |
| **Reverse Proxy** | Nginx | latest |

### 4.2 Custom Design System Components

| Component | Path | Purpose |
|---|---|---|
| `Button` | `components/ui/Button.tsx` | Primary / secondary / ghost variants |
| `Card` | `components/ui/Card.tsx` | Service, doctor, class, article cards |
| `Badge` | `components/ui/Badge.tsx` | Status, category, pilar badges |
| `Avatar` | `components/ui/Avatar.tsx` | Doctor photo dengan fallback inisial |
| `Input` | `components/ui/forms/Input.tsx` | Text, textarea, select, date inputs |
| `Modal` | `components/ui/Modal.tsx` | Konfirmasi, form popup |
| `Toast` | `components/ui/Toast.tsx` | Success, error, info notifications |
| `RichText` | `components/ui/RichText.tsx` | Wrapper Tiptap editor (admin only) |
| `ChatWidget` | `components/ChatWidget.tsx` | Floating AI chatbot inject point |

### 4.3 Frontend Route Map

#### Public Website

| Route | Halaman | Deskripsi |
|---|---|---|
| `/` | Beranda | Hero, layanan, dokter preview, kelas, testimoni, lokasi |
| `/layanan` | Semua Layanan | Grid 3 pilar: kehamilan, anak, beauty & wellness |
| `/layanan/kehamilan` | Layanan Kehamilan | Detail obgyn, NIPT, fetal medicine, prenatal yoga |
| `/layanan/anak` | Layanan Anak | Detail DSA, psikologi, play therapy, MPASI, newborn care |
| `/layanan/beauty` | Layanan Beauty & Wellness | Detail treatment aman bumil/busui, infus, body shaping, stem cell |
| `/dokter` | Semua Dokter | Grid profil dokter + spesialisasi + jadwal |
| `/dokter/[slug]` | Profil Dokter | Detail dokter: bio, spesialisasi, jadwal praktik, CTA booking |
| `/kelas` | Kelas & Workshop | Daftar kelas aktif, jadwal, harga, form pendaftaran |
| `/booking` | Booking Appointment | Form lengkap pembuatan janji |
| `/blog` | Blog & Artikel | Grid artikel edukasi: kehamilan, anak, wellness |
| `/blog/[slug]` | Detail Artikel | Konten artikel + CTA booking di sidebar |
| `/kontak` | Kontak | Peta lokasi, jam buka, nomor WhatsApp, form pesan |

#### Admin Panel (`/admin/*`)

| Route | Halaman | Deskripsi |
|---|---|---|
| `/admin/login` | Login Admin | Form email + password. Tidak ada link ke sini dari halaman publik. |
| `/admin/dashboard` | Dashboard | Stats: total booking, dokter aktif, kelas aktif, artikel published |
| `/admin/dokter` | Manage Dokter | Tabel dokter + CRUD + upload foto + kelola jadwal |
| `/admin/layanan` | Manage Layanan | Edit konten 3 pilar layanan dengan rich text |
| `/admin/kelas` | Manage Kelas | CRUD kelas/workshop + toggle aktif + lihat registrasi |
| `/admin/booking` | Manage Booking | Tabel semua booking + filter status + konfirmasi/tolak |
| `/admin/blog` | Manage Blog | CRUD artikel + rich text editor + preview + toggle publish |
| `/admin/testimoni` | Manage Testimoni | CRUD testimoni + toggle publish + atur urutan |
| `/admin/chatbot` | Manage Chatbot KB | CRUD knowledge base untuk AI chatbot inject point |
| `/admin/settings` | Settings Klinik | Edit: nama klinik, alamat, nomor WA, jam buka, sosmed links |

### 4.4 Backend API Route Map

Semua API berada di dalam Next.js App Router di bawah `app/api/`.

| Endpoint | Method | Auth | Deskripsi |
|---|---|---|---|
| `/api/auth/login` | POST | — | Login admin, return JWT set ke HttpOnly cookie |
| `/api/auth/logout` | POST | Admin | Clear HttpOnly cookie |
| `/api/auth/me` | GET | Admin | Validasi session aktif |
| `/api/booking` | POST | — | Submit booking baru dari public form |
| `/api/booking` | GET | Admin | Ambil semua booking dengan filter & pagination |
| `/api/booking/[id]` | PATCH | Admin | Update status booking (CONFIRMED / REJECTED) |
| `/api/dokter` | GET | — | Ambil semua dokter aktif (public) |
| `/api/dokter` | POST | Admin | Tambah dokter baru |
| `/api/dokter/[id]` | GET | — | Detail satu dokter (public) |
| `/api/dokter/[id]` | PUT | Admin | Update data dokter |
| `/api/dokter/[id]` | DELETE | Admin | Hapus dokter |
| `/api/dokter/[id]/jadwal` | GET | — | Jadwal praktik dokter (public) |
| `/api/dokter/[id]/jadwal` | PUT | Admin | Update jadwal dokter |
| `/api/layanan` | GET | — | Ambil semua layanan aktif (public) |
| `/api/layanan/[slug]` | GET | — | Detail satu layanan (public) |
| `/api/layanan/[slug]` | PUT | Admin | Update konten layanan |
| `/api/kelas` | GET | — | Ambil semua kelas aktif (public) |
| `/api/kelas` | POST | Admin | Tambah kelas baru |
| `/api/kelas/[id]` | PUT | Admin | Update kelas |
| `/api/kelas/[id]` | DELETE | Admin | Hapus kelas |
| `/api/kelas/[id]/register` | POST | — | Daftar kelas dari public form |
| `/api/blog` | GET | — | Ambil artikel published (public, dengan pagination) |
| `/api/blog/[slug]` | GET | — | Detail artikel (public) |
| `/api/blog` | POST | Admin | Buat artikel baru |
| `/api/blog/[slug]` | PUT | Admin | Update artikel |
| `/api/blog/[slug]` | DELETE | Admin | Hapus artikel |
| `/api/testimoni` | GET | — | Ambil testimoni published (public) |
| `/api/testimoni` | POST | Admin | Tambah testimoni |
| `/api/testimoni/[id]` | PUT | Admin | Update testimoni |
| `/api/testimoni/[id]` | DELETE | Admin | Hapus testimoni |
| `/api/chatbot/knowledge` | GET | — | Ambil knowledge base aktif (untuk chatbot inject) |
| `/api/chatbot/knowledge` | POST | Admin | Tambah FAQ ke knowledge base |
| `/api/chatbot/knowledge/[id]` | PUT | Admin | Update FAQ |
| `/api/chatbot/knowledge/[id]` | DELETE | Admin | Hapus FAQ |
| `/api/settings` | GET | — | Ambil settings klinik (public: jam, kontak, alamat) |
| `/api/settings` | PUT | Admin | Update settings klinik |
| `/api/upload` | POST | Admin | Upload file/foto ke storage |
| `/api/health` | GET | — | Health check endpoint untuk monitoring |

### 4.5 Middleware Stack

| Middleware | File | Purpose |
|---|---|---|
| `adminAuth` | `middleware.ts` | Validasi JWT dari HttpOnly cookie untuk semua `/admin/*` kecuali `/admin/login` |
| `requireAdmin` | `lib/auth.ts` | Helper untuk API Routes — cek role dari JWT payload |
| `rateLimiter` | `lib/rateLimit.ts` | Batasi request ke `/api/booking` dan `/api/auth/login` |
| `sanitizeInput` | `lib/sanitize.ts` | Strip XSS dari semua input sebelum masuk DB |
| `corsConfig` | `next.config.ts` | Batasi origin yang boleh akses API |

### 4.6 Enum Reference

| Enum | Values | Dipakai di |
|---|---|---|
| `BookingStatus` | `PENDING`, `CONFIRMED`, `REJECTED`, `COMPLETED` | `Booking` |
| `ServiceCategory` | `KEHAMILAN`, `ANAK`, `BEAUTY_WELLNESS` | `Service` |
| `DayOfWeek` | `SENIN`, `SELASA`, `RABU`, `KAMIS`, `JUMAT`, `SABTU`, `MINGGU` | `DoctorSchedule` |
| `ArticleCategory` | `KEHAMILAN`, `ANAK`, `NUTRISI`, `BEAUTY`, `WELLNESS`, `PARENTING` | `Article` |
| `ChatbotCategory` | `LAYANAN`, `DOKTER`, `KELAS`, `BOOKING`, `LOKASI`, `HARGA`, `UMUM` | `ChatbotKnowledge` |
| `SettingKey` | `clinic_name`, `address`, `whatsapp`, `hours_weekday`, `hours_weekend`, `instagram`, `maps_embed` | `ClinicSetting` |

---

## 5. Design System

### 5.1 Color Palette

Palette diturunkan dari konten Instagram @amnion.clinic yang konsisten menggunakan tone warm feminine. Logo gold (`#C4922A`) dipakai sebagai accent premium.

| Token | Hex | Penggunaan |
|---|---|---|
| `--color-primary` | `#C8938A` | CTA primer, heading accent, active state |
| `--color-primary-light` | `#DEB8B3` | Hover state, soft background |
| `--color-primary-dark` | `#A8736A` | Pressed state, dark variant |
| `--color-secondary` | `#8FA68B` | Badge, tag, section accent |
| `--color-secondary-light` | `#B8CDB5` | Background section, divider |
| `--color-accent` | `#C4A882` | Champagne — highlight, divider premium |
| `--color-gold` | `#C4922A` | Logo gold — icon, decorative detail |
| `--color-bg` | `#FAF8F5` | Background utama halaman |
| `--color-surface` | `#FFFFFF` | Card, modal, input background |
| `--color-surface-alt` | `#F2EDE8` | Section background alternate |
| `--color-text-primary` | `#2D2926` | Teks utama |
| `--color-text-secondary` | `#6B5E58` | Teks sekunder, placeholder |
| `--color-text-muted` | `#9A8D88` | Metadata, label kecil |
| `--color-border` | `#E8E0DC` | Border card, input |
| `--color-border-strong` | `#C8B8B3` | Divider, separator |
| `--color-success` | `#6A9E73` | Status confirmed, success toast |
| `--color-error` | `#C8635A` | Status rejected, error toast |
| `--color-warning` | `#C4A340` | Status pending |

### 5.2 Typography

Tidak ada aksen italic di seluruh codebase. Zero italic enforced di CSS level.

| Token | Value | Penggunaan |
|---|---|---|
| `--font-heading` | `'Cormorant Garamond', serif` | H1, H2, H3 — editorial, premium |
| `--font-body` | `'Plus Jakarta Sans', sans-serif` | Body, label, UI, admin panel |
| `--font-weight-regular` | `400` | Body text |
| `--font-weight-medium` | `500` | Label, nav, button |
| `--font-weight-semibold` | `600` | Subheading, card title |
| `--font-weight-bold` | `700` | H1, H2 heading |
| `--font-size-xs` | `12px` | Badge, metadata, caption |
| `--font-size-sm` | `14px` | Body kecil, label form |
| `--font-size-base` | `16px` | Body utama |
| `--font-size-lg` | `18px` | Lead paragraph |
| `--font-size-xl` | `24px` | H3, card heading |
| `--font-size-2xl` | `32px` | H2 section |
| `--font-size-3xl` | `48px` | H1 beranda (desktop) |
| `--font-size-4xl` | `60px` | Hero headline (desktop) |
| `--line-height-tight` | `1.2` | Heading |
| `--line-height-normal` | `1.6` | Body |
| `--line-height-loose` | `1.8` | Long-form article |

### 5.3 Spacing & Layout

| Token | Value | Penggunaan |
|---|---|---|
| `--space-1` | `4px` | Micro gap |
| `--space-2` | `8px` | Inline gap |
| `--space-3` | `12px` | Component internal |
| `--space-4` | `16px` | Standard gap |
| `--space-5` | `20px` | Card padding |
| `--space-6` | `24px` | Section internal |
| `--space-8` | `32px` | Large component |
| `--space-10` | `40px` | Section padding |
| `--space-12` | `48px` | Section gap |
| `--space-16` | `64px` | Hero padding |
| `--space-20` | `80px` | Section vertical |
| `--radius-sm` | `6px` | Badge, tag |
| `--radius-md` | `10px` | Button, input |
| `--radius-lg` | `16px` | Card |
| `--radius-xl` | `24px` | Modal, large card |
| `--radius-full` | `9999px` | Pill, avatar |
| `--shadow-sm` | `0 1px 3px rgba(45,41,38,0.08)` | Input, small card |
| `--shadow-md` | `0 4px 16px rgba(45,41,38,0.10)` | Card hover |
| `--shadow-lg` | `0 8px 32px rgba(45,41,38,0.12)` | Modal |
| `--max-width` | `1200px` | Container utama |
| `--max-width-text` | `720px` | Artikel, prose |

---

## 6. AI Chatbot Integration

Chatbot tidak dibangun dari nol di project ini. Amnion Clinic website menyediakan **inject point** berupa `<ChatWidget />` component yang siap disambungkan ke sistem chatbot eksternal milik developer.

### 6.1 ChatWidget Component

```tsx
// components/ChatWidget.tsx
// Inject point — disambungkan ke sistem AI chatbot eksternal

interface ChatWidgetProps {
  endpoint?: string        // URL endpoint chatbot eksternal
  knowledgeBase?: FAQ[]   // Data dari /api/chatbot/knowledge (opsional fallback)
  clinicPhone?: string    // Nomor WA untuk fallback CTA
}
```

### 6.2 Knowledge Base dari Admin Panel

Admin dapat mengelola FAQ melalui `/admin/chatbot`. Data ini tersimpan di tabel `chatbot_knowledge` dan dapat diambil via `GET /api/chatbot/knowledge` oleh sistem chatbot eksternal sebagai context tambahan.

| Field | Tipe | Keterangan |
|---|---|---|
| `category` | enum | LAYANAN, DOKTER, KELAS, BOOKING, LOKASI, HARGA, UMUM |
| `question` | string | Pertanyaan umum dari pasien |
| `answer` | text | Jawaban yang sudah dikurasi tim klinik |
| `is_active` | boolean | Toggle aktif/nonaktif per FAQ |

### 6.3 Fallback Behavior

Jika chatbot eksternal tidak tersedia atau belum diinjek, `ChatWidget` menampilkan tombol WhatsApp sebagai fallback sehingga user tidak pernah stuck.

---

## 7. Deployment Architecture

### 7.1 Infrastruktur VPS

```
Internet
    |
    v
[ Nginx reverse proxy ]
    |
    |-- / → Next.js App (port 3000, managed by PM2)
    |-- /uploads → Static file serving (foto dokter, artikel)
    |-- SSL termination (Let's Encrypt / certbot)
    |
    v
[ PostgreSQL ] (localhost, port 5432)
```

### 7.2 Environment Variables

| Variable | Keterangan |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key untuk sign JWT admin |
| `JWT_EXPIRES_IN` | Durasi token, default `8h` |
| `NEXT_PUBLIC_SITE_URL` | URL publik website |
| `NEXT_PUBLIC_WA_NUMBER` | Nomor WhatsApp klinik |
| `UPLOAD_DIR` | Path direktori upload di server |
| `NODE_ENV` | `production` |

### 7.3 PM2 Config

```js
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'amnion-clinic',
    script: 'node_modules/.bin/next',
    args: 'start',
    instances: 1,
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
```

### 7.4 Nginx Config Skeleton

```nginx
server {
    listen 80;
    server_name amnionclinic.com www.amnionclinic.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name amnionclinic.com www.amnionclinic.com;

    ssl_certificate /etc/letsencrypt/live/amnionclinic.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/amnionclinic.com/privkey.pem;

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
        add_header Cache-Control "public, no-transform";
    }
}
```

---

## 8. Project File Structure

```
amnion-clinic/
├── app/
│   ├── (public)/                    # Public website layout
│   │   ├── layout.tsx               # Shared layout: Navbar, Footer, ChatWidget
│   │   ├── page.tsx                 # / Beranda
│   │   ├── layanan/
│   │   │   ├── page.tsx             # /layanan
│   │   │   └── [slug]/page.tsx      # /layanan/[slug]
│   │   ├── dokter/
│   │   │   ├── page.tsx             # /dokter
│   │   │   └── [slug]/page.tsx      # /dokter/[slug]
│   │   ├── kelas/page.tsx           # /kelas
│   │   ├── booking/page.tsx         # /booking
│   │   ├── blog/
│   │   │   ├── page.tsx             # /blog
│   │   │   └── [slug]/page.tsx      # /blog/[slug]
│   │   └── kontak/page.tsx          # /kontak
│   ├── admin/                       # Admin panel (auth-protected)
│   │   ├── login/page.tsx           # /admin/login
│   │   ├── layout.tsx               # Admin layout: Sidebar, TopBar
│   │   ├── dashboard/page.tsx       # /admin/dashboard
│   │   ├── dokter/page.tsx          # /admin/dokter
│   │   ├── layanan/page.tsx         # /admin/layanan
│   │   ├── kelas/page.tsx           # /admin/kelas
│   │   ├── booking/page.tsx         # /admin/booking
│   │   ├── blog/page.tsx            # /admin/blog
│   │   ├── testimoni/page.tsx       # /admin/testimoni
│   │   ├── chatbot/page.tsx         # /admin/chatbot
│   │   └── settings/page.tsx        # /admin/settings
│   └── api/
│       ├── auth/
│       │   ├── login/route.ts
│       │   ├── logout/route.ts
│       │   └── me/route.ts
│       ├── booking/route.ts
│       ├── booking/[id]/route.ts
│       ├── dokter/route.ts
│       ├── dokter/[id]/route.ts
│       ├── dokter/[id]/jadwal/route.ts
│       ├── layanan/route.ts
│       ├── layanan/[slug]/route.ts
│       ├── kelas/route.ts
│       ├── kelas/[id]/route.ts
│       ├── kelas/[id]/register/route.ts
│       ├── blog/route.ts
│       ├── blog/[slug]/route.ts
│       ├── testimoni/route.ts
│       ├── testimoni/[id]/route.ts
│       ├── chatbot/knowledge/route.ts
│       ├── chatbot/knowledge/[id]/route.ts
│       ├── settings/route.ts
│       ├── upload/route.ts
│       └── health/route.ts
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Modal.tsx
│   │   ├── Toast.tsx
│   │   ├── RichText.tsx
│   │   └── forms/
│   │       ├── Input.tsx
│   │       ├── Textarea.tsx
│   │       ├── Select.tsx
│   │       └── DatePicker.tsx
│   ├── public/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── ServiceCard.tsx
│   │   ├── DoctorCard.tsx
│   │   ├── ClassCard.tsx
│   │   ├── ArticleCard.tsx
│   │   ├── TestimonialCard.tsx
│   │   ├── BookingForm.tsx
│   │   └── WhatsAppButton.tsx
│   ├── admin/
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   ├── DataTable.tsx
│   │   ├── StatsCard.tsx
│   │   └── ConfirmModal.tsx
│   └── ChatWidget.tsx               # AI chatbot inject point
├── lib/
│   ├── auth.ts                      # JWT helper & requireAdmin
│   ├── db.ts                        # Prisma client singleton
│   ├── sanitize.ts                  # Input sanitization
│   ├── rateLimit.ts                 # Rate limiter
│   └── utils.ts                     # Shared utilities
├── prisma/
│   ├── schema.prisma                # Database schema
│   └── seed.ts                      # Seed data awal
├── styles/
│   ├── globals.css                  # CSS variables, reset, base
│   ├── design-system.css            # Design system tokens
│   └── components/                  # Per-component CSS modules
├── middleware.ts                     # Admin route protection
├── next.config.ts
├── tsconfig.json
├── ecosystem.config.js              # PM2 config
└── .env.example
```

---

> **End of Document** — Architecture reference untuk Amnion Clinic website.
> Semua route, model, dan enum didefinisikan sebelum coding dimulai.
> Next step: implement design system globals.css → Navbar + Footer → Beranda.
