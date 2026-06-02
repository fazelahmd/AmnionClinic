import path from 'node:path'
import { config as loadEnv } from 'dotenv'

// Next.js convention: .env.local overrides .env (both optional).
loadEnv({ path: path.resolve(process.cwd(), '.env') })
loadEnv({ path: path.resolve(process.cwd(), '.env.local'), override: true })

import { PrismaPg } from '@prisma/adapter-pg'
import {
  ArticleCategory,
  ChatbotCategory,
  DayOfWeek,
  Pilar,
  Prisma,
  PrismaClient,
  SettingKey,
} from '@prisma/client'
import bcrypt from 'bcryptjs'
import { ARTICLES } from '../lib/data/articles'
import { CLASSES } from '../lib/data/classes'
import { DOCTORS } from '../lib/data/doctors'
import { SPEC_CONFIG } from '../lib/data/doctor-spec'
import { SERVICES, type ServiceSlug } from '../lib/data/services'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run prisma/seed.ts')
}

const adapter = new PrismaPg(databaseUrl)
const prisma = new PrismaClient({ adapter })

const pilarBySlug: Record<ServiceSlug, Pilar> = {
  kehamilan: Pilar.KEHAMILAN,
  anak: Pilar.ANAK,
  beauty: Pilar.BEAUTY_WELLNESS,
}

const articleCategoryByName: Record<string, ArticleCategory> = {
  Kehamilan: ArticleCategory.KEHAMILAN,
  Anak: ArticleCategory.ANAK,
  Kelas: ArticleCategory.PARENTING,
  'Beauty & Wellness': ArticleCategory.BEAUTY,
}

const dayByShortName: Record<string, DayOfWeek> = {
  Sen: DayOfWeek.SENIN,
  Sel: DayOfWeek.SELASA,
  Rab: DayOfWeek.RABU,
  Kam: DayOfWeek.KAMIS,
  Jum: DayOfWeek.JUMAT,
  Sab: DayOfWeek.SABTU,
  Min: DayOfWeek.MINGGU,
}

function toTimeRange(time: string) {
  const [start = '09', end = '15'] = time.split('–')
  return {
    timeStart: `${start.padStart(2, '0')}:00`,
    timeEnd: `${end.padStart(2, '0')}:00`,
  }
}

function quotaToNumber(quota: number | string) {
  if (typeof quota === 'number') return quota
  const match = quota.match(/\d+/)
  return match ? Number(match[0]) : 0
}

async function seedSettings() {
  const settings: Array<{ key: SettingKey; value: string }> = [
    { key: SettingKey.clinic_name, value: 'Amnion Clinic' },
    { key: SettingKey.address, value: 'Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan' },
    { key: SettingKey.whatsapp_number, value: '6287778108320' },
    { key: SettingKey.phone_number, value: '0877-7810-8320' },
    { key: SettingKey.hours_weekday, value: 'Senin-Jumat 09.00-21.00' },
    { key: SettingKey.hours_weekend, value: 'Sabtu-Minggu 09.00-15.00' },
    { key: SettingKey.instagram_url, value: 'https://instagram.com/amnion.clinic' },
    { key: SettingKey.maps_link, value: 'https://maps.google.com/?q=Park%208%20Boulevard%20Bintaro%20Sektor%209' },
    { key: SettingKey.email, value: 'halo@amnionclinic.com' },
  ]

  await Promise.all(
    settings.map((setting) =>
      prisma.clinicSetting.upsert({
        where: { key: setting.key },
        update: { value: setting.value },
        create: setting,
      }),
    ),
  )
}

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL ?? ''
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'change-this-password'
  const passwordHash = await bcrypt.hash(password, 12)

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, name: 'Amnion Admin' },
    create: {
      email,
      passwordHash,
      name: 'Amnion Admin',
    },
  })
}

async function seedServices() {
  await Promise.all(
    Object.values(SERVICES).map((service, index) =>
      prisma.service.upsert({
        where: { slug: service.slug },
        update: {
          pilar: pilarBySlug[service.slug],
          title: service.shortName,
          description: service.heroDesc,
          content: `<p>${service.detailDesc}</p>`,
          iconName: service.heroCaption.iconName,
          heroImageUrl: service.heroBackground.src,
          heroImageAlt: service.heroBackground.alt,
          facilityImageUrl: service.facilityImage.src,
          facilityImageAlt: service.facilityImage.alt,
          isActive: true,
          displayOrder: index + 1,
        },
        create: {
          slug: service.slug,
          pilar: pilarBySlug[service.slug],
          title: service.shortName,
          description: service.heroDesc,
          content: `<p>${service.detailDesc}</p>`,
          iconName: service.heroCaption.iconName,
          heroImageUrl: service.heroBackground.src,
          heroImageAlt: service.heroBackground.alt,
          facilityImageUrl: service.facilityImage.src,
          facilityImageAlt: service.facilityImage.alt,
          isActive: true,
          displayOrder: index + 1,
        },
      }),
    ),
  )
}

async function seedDoctors() {
  for (let index = 0; index < DOCTORS.length; index += 1) {
    const doctor = DOCTORS[index]
    const pilar = SPEC_CONFIG[doctor.specType].pilar
    const created = await prisma.doctor.upsert({
      where: { slug: doctor.slug },
      update: {
        name: doctor.name,
        title: doctor.badge,
        specialization: doctor.role,
        pilar,
        specType: doctor.specType,
        bio: doctor.bio,
        isActive: true,
        displayOrder: index + 1,
      },
      create: {
        slug: doctor.slug,
        name: doctor.name,
        title: doctor.badge,
        specialization: doctor.role,
        pilar,
        specType: doctor.specType,
        bio: doctor.bio,
        isActive: true,
        displayOrder: index + 1,
      },
    })

    await prisma.doctorSchedule.deleteMany({ where: { doctorId: created.id } })
    await prisma.doctorSchedule.createMany({
      data: doctor.schedules.map((schedule) => ({
        doctorId: created.id,
        dayOfWeek: dayByShortName[schedule.day],
        ...toTimeRange(schedule.time),
      })),
    })
  }
}

async function seedClasses() {
  await Promise.all(
    CLASSES.map((classItem) =>
      prisma.class.upsert({
        where: { id: classItem.id },
        update: {
          title: classItem.title,
          description: classItem.description,
          scheduleDay: classItem.scheduleDay,
          scheduleTime: classItem.scheduleTime,
          price: classItem.price,
          priceOld: classItem.priceOld ?? null,
          quota: quotaToNumber(classItem.quota),
          isActive: true,
        },
        create: {
          id: classItem.id,
          title: classItem.title,
          description: classItem.description,
          scheduleDay: classItem.scheduleDay,
          scheduleTime: classItem.scheduleTime,
          price: classItem.price,
          priceOld: classItem.priceOld ?? null,
          quota: quotaToNumber(classItem.quota),
          isActive: true,
        },
      }),
    ),
  )
}

async function seedArticles() {
  await Promise.all(
    ARTICLES.map((article) =>
      prisma.article.upsert({
        where: { slug: article.slug },
        update: {
          title: article.title,
          excerpt: article.excerpt,
          content: article.content.map((paragraph) => `<p>${paragraph}</p>`).join(''),
          coverUrl: article.cardImage.src,
          category: articleCategoryByName[article.category] ?? ArticleCategory.PARENTING,
          isPublished: true,
          publishedAt: new Date(article.publishedAt),
        },
        create: {
          slug: article.slug,
          title: article.title,
          excerpt: article.excerpt,
          content: article.content.map((paragraph) => `<p>${paragraph}</p>`).join(''),
          coverUrl: article.cardImage.src,
          category: articleCategoryByName[article.category] ?? ArticleCategory.PARENTING,
          isPublished: true,
          publishedAt: new Date(article.publishedAt),
        },
      }),
    ),
  )
}

async function seedChatbotKnowledge() {
  const items = [
    {
      category: ChatbotCategory.BOOKING,
      question: 'Bagaimana cara booking di Amnion Clinic?',
      answer:
        'Pengunjung dapat mengisi form booking di website atau menghubungi WhatsApp Amnion Clinic. Tim admin akan mengonfirmasi jadwal via WhatsApp.',
    },
    {
      category: ChatbotCategory.LOKASI,
      question: 'Di mana lokasi Amnion Clinic?',
      answer: 'Amnion Clinic berada di Park 8 Boulevard, Bintaro Sektor 9, Tangerang Selatan.',
    },
    {
      category: ChatbotCategory.UMUM,
      question: 'Apakah Amnion Clinic menerima walk-in?',
      answer:
        'Model kunjungan utama adalah by appointment only agar dokter, ruangan, dan slot waktu dapat disiapkan dengan baik.',
    },
  ]

  await Promise.all(
    items.map((item, index) =>
      prisma.chatbotKnowledge.upsert({
        where: {
          category_question: {
            category: item.category,
            question: item.question,
          },
        },
        update: {
          answer: item.answer,
          isActive: true,
          displayOrder: index + 1,
        },
        create: {
          ...item,
          isActive: true,
          displayOrder: index + 1,
        },
      }),
    ),
  )
}

async function seedAboutPage() {
  const { ABOUT_DEFAULTS, ABOUT_PAGE_ID } = await import('../lib/about-defaults')
  await prisma.aboutPage.upsert({
    where: { id: ABOUT_PAGE_ID },
    update: {},
    create: {
      id: ABOUT_PAGE_ID,
      heroEyebrow: ABOUT_DEFAULTS.heroEyebrow,
      heroTitleLine1: ABOUT_DEFAULTS.heroTitleLine1,
      heroTitleLine2: ABOUT_DEFAULTS.heroTitleLine2,
      heroTitleAccent: ABOUT_DEFAULTS.heroTitleAccent,
      heroDesc: ABOUT_DEFAULTS.heroDesc,
      trustStats: ABOUT_DEFAULTS.trustStats as unknown as Prisma.InputJsonValue,
      philosophyEyebrow: ABOUT_DEFAULTS.philosophyEyebrow,
      philosophyTitleLine1: ABOUT_DEFAULTS.philosophyTitleLine1,
      philosophyTitleLine2: ABOUT_DEFAULTS.philosophyTitleLine2,
      philosophyDesc: ABOUT_DEFAULTS.philosophyDesc,
      philosophyItems: ABOUT_DEFAULTS.philosophyItems as unknown as Prisma.InputJsonValue,
      visionEyebrow: ABOUT_DEFAULTS.visionEyebrow,
      visionTitleLine1: ABOUT_DEFAULTS.visionTitleLine1,
      visionTitleLine2: ABOUT_DEFAULTS.visionTitleLine2,
      visionDesc: ABOUT_DEFAULTS.visionDesc,
      visionFeatures: ABOUT_DEFAULTS.visionFeatures as unknown as Prisma.InputJsonValue,
    },
  })
}

async function main() {
  await seedSettings()
  await seedAdmin()
  await seedServices()
  await seedDoctors()
  await seedClasses()
  await seedArticles()
  await seedChatbotKnowledge()
  await seedAboutPage()
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
